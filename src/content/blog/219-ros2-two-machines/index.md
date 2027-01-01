---
title: 'How to Connect ROS 2 Across Two Machines: Discovery, Domain IDs and Zenoh, Tested'
subtitle: Why the robot answers ping but its topics stay invisible, which setting fixes which problem, and why camera images vanish on a slightly lossy link
date: '2027-01-01'
article_no: 219
category: Software Developments
pillar: toolbox
tags:
- ros2
- robotics
- networking
- zenoh
- dds
summary: 'Two ROS 2 machines on the same network normally find each other with no setup. When they don''t, the cause is usually one of three things: a different domain ID, a network that blocks multicast, or two different subnet...'
medium_url: 'https://just-merwan.medium.com/how-to-connect-ros-2-across-two-machines-discovery-domain-ids-and-zenoh-tested-a812dfce4745'
canonical: ''
hero: ./assets/cover.png
hero_alt: Two small computers on a bench joined by a tin-can telephone, and the string is cut (own 3D render)
---

> **TLDR**: Two ROS 2 machines on the same network normally find each other with no setup. When they don't, the cause is usually one of three things: a different domain ID, a network that blocks multicast, or two different subnets. In our tests one environment variable, `ROS_STATIC_PEERS`, fixed the last two, and Zenoh fixed them with two connected routers. Finding each other is only half of it: with 1 % of packets lost, not one of our image-sized (1 MB) best-effort messages arrived with either DDS default, while Zenoh delivered all of them. Fast DDS did too, after one extra setting.

Hey there, picture the first day with a new robot. The laptop pings it, SSH works, the camera node is running. You type `ros2 topic list` on the laptop and the camera isn't there. Nothing crashed and there is no error message. The two machines simply don't know about each other.

In this article three things are covered: how ROS 2 machines find each other, which setting to use when they don't, and what happens to large messages such as camera images once the link starts losing packets. Each one is tested, with the commands to copy.

If ROS itself is new to you, start with my earlier article [What is ROS? Robot Operating System](https://just-merwan.medium.com/all-you-need-to-know-to-get-started-with-ros-the-robot-operating-system-a811ed6b9014) [1], which explains what it is and why robot builders need it. For this article, two ROS words are enough. A *node* is one program, for example the one that reads the camera. A *topic* is a named channel, like a radio station: the camera node broadcasts on `/camera`, and any node that wants the pictures tunes in.

## How two ROS 2 machines find each other

ROS 1 had a master: one program that knew everybody. ROS 2 has none by default. Each program announces itself on the network, and the others answer. This step is called **discovery**.

The announcing is done by the *middleware*, the layer under ROS 2 that moves the messages. Think of it as the postal service of the robot: your program hands over a letter and doesn't care which truck carries it. You can swap it without changing your code. Three open-source ones matter here [2]:

* **Fast DDS**, the default, also in the current long-term release, Lyrical Luth (May 2026) [2][3].
* **Cyclone DDS**, the other widely used DDS implementation. DDS is an industry standard for publish/subscribe messaging.
* **Zenoh**, the newer option, which is not DDS. It has been a fully supported (Tier 1) choice since the Kilted release of 2025 [4].

Both DDS options announce themselves by **multicast**: one packet sent to a group address, which the network copies to everyone listening. It is like calling out a name in a room. It works when everyone is in the same room and the room lets you shout. That gives three ways to fail:

![Three reasons two ROS 2 machines stay invisible to each other: different domain ID, multicast blocked, different subnets (own figure)](./assets/fig-three-reasons.png)

1. **Different domain ID.** `ROS_DOMAIN_ID` is a number that separates groups on one network, like the channel on a walkie-talkie. Two people on different channels can stand side by side and never hear each other. Machines with different numbers ignore each other. The default is 0, and 0 to 101 is the safe range [5].
2. **Multicast is blocked or unreliable.** Common on Wi-Fi: the Fast DDS documentation itself warns that multicast is less reliable there than on Ethernet [6].
3. **Different subnets.** A subnet is the group of addresses behind one router, and discovery only reaches its own by default [7]. A robot with its own router is in another room.

In all three cases `ping` can still work, because ping doesn't use multicast. Ping is like ringing one doorbell: you already have the address, and you only ask "is anyone home?". Discovery has to find out first who lives in the street. That is why the problem is so confusing.

**What is TCP, and what is UDP?** You will meet both words below. Networks don't send a long message in one go. They cut it into small *packets*, like posting a book page by page, each page in its own envelope. TCP and UDP are two ways to post those envelopes:

* **TCP is registered mail.** Every page is numbered, and the receiver confirms what arrived. If page 12 gets lost, the sender posts page 12 again, and the reader gets the book complete and in the right order [21]. SSH and most file downloads travel this way.
* **UDP is a stack of postcards.** You drop them in the mailbox and walk away. It is quick and simple, but nobody tells you when one goes missing [22]. Live video and games often use it, because a late picture is worth less than the next one.

Keep the two in mind: both DDS options use UDP between machines by default, and Zenoh uses TCP. It will explain the lost camera images further down.

## Our test: two isolated hosts, 22 setups

We ran ROS 2 Jazzy in two containers, each with its own network stack, connected by a virtual network. One published ten short messages per second; the other started listening, and we measured the time until the first message. Five tries per setup, giving up after ten seconds. In every setup we also checked that the two hosts could reach each other over TCP, so a "no" means that ROS 2 failed, not the network [8].

| Situation | Fast DDS | Cyclone DDS | Zenoh, two connected routers |
| --- | --- | --- | --- |
| Same subnet | yes, 0.3 s | yes, 0.2 s | yes, 0.2 s |
| Different domain ID | **no** | **no** | **no** |
| Multicast blocked | **no** | **no** | yes, 0.2 s |
| Multicast blocked, with `ROS_STATIC_PEERS` | yes, 0.3 s | yes, 0.1 s | not applicable |
| Two subnets | **no** | **no** | yes, 0.2 s |
| Two subnets, with `ROS_STATIC_PEERS` | yes, 0.3 s | yes, 0.2 s | not applicable |
| One machine set to `LOCALHOST` | **no** | **no** | not applicable |

Times are the median of five tries. Every "no" was five out of five.

Two things to know about the Zenoh column. With **no router** running, not even two programs on the *same* machine found each other. With one router per machine but **no link between them**, each machine saw only itself. Both are by design [9], and both look exactly like the DDS problem you were trying to escape.

## STEP 1: Rule out the easy causes

Run these on **both** machines and compare the output:

```bash
printenv | grep -E "ROS_|RMW_|FASTDDS|CYCLONE|ZENOH"   # must match on both sides
```

* `ROS_DOMAIN_ID`: same number, or unset on both.
* `RMW_IMPLEMENTATION`: same middleware. Different DDS vendors may talk to each other, but this is not guaranteed [2], and Zenoh doesn't talk to DDS nodes directly.
* `ROS_AUTOMATIC_DISCOVERY_RANGE`: if one side says `LOCALHOST`, it only looks at its own machine [7]. In our test, setting it on one side was enough to break the link.

Then test multicast itself, without any topic involved:

```bash
ros2 multicast receive     # machine A, start this first
ros2 multicast send        # machine B
```

If A prints `Received from … 'Hello World!'`, multicast works. If it prints nothing, check the firewall first [10], then go to STEP 2.

After changing a variable, run `ros2 daemon stop`. The command-line tools ask a background process that still has the old settings.

## STEP 2: Tell ROS 2 where the other machine is

Stay with your current DDS and give it the address:

```bash
export ROS_STATIC_PEERS="192.168.1.20"     # the other machine; separate several with ;
```

That sends the announcement straight to that address instead of shouting it to the room. The machines must already be able to reach each other, so `ping` has to work first. In our test it was enough to set this on **one** of the two machines, for both a blocked multicast and two subnets. The ROS 2 documentation says the same: one side is enough as long as neither side has discovery switched off [7]. It exists since ROS 2 Iron [20]; on Humble you need the vendor's own configuration file.

* **PROS:** one line, no extra program, works with both DDS options.
* **CONS:** you maintain a list of addresses, so give the robots fixed ones; every node still talks to every other node during discovery (more on that below).

Fast DDS also offers a **Discovery Server**: one known address that every node asks. It worked in our test with multicast blocked and across subnets. The first message took about 1.1 seconds instead of 0.3 [8].

```bash
fastdds discovery -i 0 -l 0.0.0.0 -p 11811            # on the robot
export ROS_DISCOVERY_SERVER=192.168.1.10:11811        # on both machines, before starting nodes
```

## STEP 3: Or switch to Zenoh

With Zenoh, each machine runs one small **router**. Local nodes find each other through it, and you connect the two routers over a single TCP port, 7447 [9].

The router is like the reception desk of an office building. Nobody shouts through the corridors: each employee tells the desk who they are, and the two desks call each other on one phone line. The *port* is the extension number of that line, so the firewall only has to let one number through. (It is a program, not the Wi-Fi box that is also called a router.)

```bash
sudo apt install ros-jazzy-rmw-zenoh-cpp              # both machines
export RMW_IMPLEMENTATION=rmw_zenoh_cpp               # both machines, in every terminal

# robot (192.168.1.10): its own router
ros2 run rmw_zenoh_cpp rmw_zenohd

# laptop: a router that connects to the robot's
export ZENOH_CONFIG_OVERRIDE='connect/endpoints=["tcp/192.168.1.10:7447"]'
ros2 run rmw_zenoh_cpp rmw_zenohd
```

Set the override only in the terminal that runs the router: the same variable also changes nodes started there [9].

The documentation warns about one trap: the default router listens on IPv6, and on a machine without IPv6 it stops at start-up. The fix, which is also how we ran it, is to make it listen on IPv4, with `listen/endpoints=["tcp/0.0.0.0:7447"]` in the same override [9].

* **PROS:** no multicast at all; one port to open in the firewall; crosses subnets.
* **CONS:** a router to start and keep alive on every machine; the default router listens on all interfaces without authentication, so don't expose it to a network you don't trust [11]; every machine has to switch.

## How much does discovery cost?

With DDS, every program introduces itself to every other one, so the traffic grows much faster than the number of nodes. We started idle nodes on both hosts and counted what crossed the network in roughly the first half minute [8].

![Packets on the network while idle ROS 2 nodes find each other, for 6 and 20 nodes, with Fast DDS, Cyclone DDS and Zenoh (own figure)](./assets/fig-discovery-traffic.png)

Going from 6 to 20 nodes multiplied the Fast DDS packets by about 12, from roughly 1,700 to 21,000. Cyclone DDS went from about 730 to 5,600. Zenoh stayed between 200 and 300, because each machine sends its list through one router connection.

A cable can usually carry that. On shared Wi-Fi it can hurt: in 2022 a ROS developer wrote that their team kept "regularly bringing down our network" with ROS 2 on default settings, because of the multicast traffic [12]. A different domain ID per robot limits who talks to whom, and it costs nothing.

## Found each other, but the images don't arrive

This is the part that is easy to miss. Discovery can be perfect, small messages can flow, and the camera topic can still be empty.

We dropped 1 % of the packets at random in both directions and sent 60 messages per run, ten per second: first tiny ones (100 bytes), then image-sized ones (1 MB). We tested both delivery settings ROS 2 offers: *best effort* (send once, typical for sensors) and *reliable* (send again if something is missing). That is the postcard and the registered letter again, this time handled by the middleware instead of the network.

![Share of 1 MB messages that arrive when 1 % of packets are lost, per middleware and setting (own figure)](./assets/fig-loss.png)

| 1 MB messages that arrived, at 1 % packet loss | Best effort | Reliable |
| --- | --- | --- |
| Fast DDS, default | 0 of 240 | 5 of 240 |
| Cyclone DDS, default | 0 of 240 | 96 of 240 |
| Zenoh, default (TCP) | 240 of 240 | 240 of 240 |
| Fast DDS, `LARGE_DATA` | 180 of 180 | 180 of 180 |
| Cyclone DDS, small datagrams | 0 of 180 | 180 of 180 |

The tiny messages were fine everywhere: at least 58 of 60 arrived in every setup [8].

**Why.** A 1 MB image doesn't fit in one packet. It is cut into about 700. In best effort, all 700 must arrive or the image is thrown away. With each packet having a 99 % chance, the chance for the whole image is 0.99 multiplied by itself 700 times: about 0.1 %. It is a 700-piece puzzle that gets thrown in the bin as soon as one piece is missing.

"Reliable" should repair this, and with the default settings it mostly didn't. DDS sends the image in pieces of up to 64 KB, and the network cuts each of those into about 45 packets. Lose one packet and the whole 64 KB piece is lost and must be sent again, with the same odds. In mail terms: page 12 is missing, so you post the whole chapter again, and the new copy can lose a page too. Meanwhile new images keep coming. A 2025 study of ROS 2 over wireless links names this excessive fragmentation as one of three causes of the same problem [13].

**The fixes we tested:**

```bash
# Fast DDS: discover over UDP, move the data over TCP. Set it on BOTH machines.
export FASTDDS_BUILTIN_TRANSPORTS=LARGE_DATA

# Cyclone DDS: pieces that fit in one packet, so only the lost packet is sent again.
# Needs "reliable" on the topic: best effort still lost every image.
export CYCLONEDDS_URI='<CycloneDDS><Domain><General><MaxMessageSize>1400B</MaxMessageSize><FragmentSize>1300B</FragmentSize></General></Domain></CycloneDDS>'
```

`LARGE_DATA` is a documented Fast DDS mode for exactly this case [14]. Zenoh needed nothing because its default transport is already TCP, the registered mail from above: only the missing page is posted again.

The price is delay. The typical image took 6 to 9 ms, but the slowest ones waited up to about 0.23 seconds for a repair [8]. For a map or a monitoring screen that is fine. For a controller that steers on the image, an old image can be worse than a missing one, so send less: compress it, lower the rate, or process it on the robot.

## Who does this for real

* **Search and rescue, underground.** Team CoSTAR (NASA JPL and partners) used a hybrid of ROS 1 and ROS 2 to share data between robots exploring the DARPA Subterranean Challenge's Urban Circuit, which they won [15].
* **Space exploration tests.** In a lunar analogue mission in a Swiss quarry, a team of legged and wheeled robots ran ROS 2 with Fast DDS. Each robot had its own domain ID, with a bridge for the few shared topics. The authors report that this partitioning helped significantly, and that large scientific files went outside ROS 2 altogether [16].
* **Rover mesh networks.** A comparison on two Leo Rovers over a Wi-Fi mesh measured lower delay and better reachability with Zenoh than with Fast DDS or Cyclone DDS, at the cost of more memory [17].

The common pattern: keep most topics inside each robot, and share few and small things between them.

## Which one should you pick? (checked 31 December 2026)

1. **Two machines, one cable or a good network:** change nothing. The default works.
2. **Multicast blocked, or two subnets, and a handful of machines:** `ROS_STATIC_PEERS`.
3. **Large messages over a link that loses packets:** Fast DDS with `LARGE_DATA`, or Zenoh.
4. **Many nodes, Wi-Fi, several robots:** try Zenoh. One port, no multicast, far less discovery traffic.
5. **Always:** a domain ID per robot or per team, written down somewhere everyone can see it.

There is no overall winner. Clearpath Robotics ran a full workshop on this choice at ROSCon 2026 and came to the same conclusion: it depends on the deployment [18]. For a team, the cheap decision is to test your own largest topic on your own network for an hour before choosing.

## Limits of this test

* **Virtual network, one computer.** The two hosts were containers on one machine. The yes/no answers carry over; the milliseconds don't.
* **Synthetic messages.** The 1 MB messages were blocks of data, not real camera frames. Even without packet loss, Fast DDS in best effort delivered 54 of 60, so on our setup it was already close to its limit.
* **Random loss is not Wi-Fi.** Real Wi-Fi repeats lost packets itself and loses them in bursts. Our 1 % is what is left after that, and your network may be better or worse.
* **Small runs.** Five tries per discovery setup, 60 messages per loss run, one message size of 1 MB at ten per second. The size of the gap is clear; the exact counts are not. Cyclone's reliable runs, for example, ranged from 5 to 40 out of 60.
* **One release.** ROS 2 Jazzy, with Fast DDS 2.14, Cyclone DDS 0.10 and rmw_zenoh 0.2.13. We did not test Lyrical.

## Key Take-Aways

After reading this article you should be able to answer for yourself, and why not explain to others, the following:

* Why can a robot answer `ping` while its topics stay invisible? Discovery uses multicast, ping doesn't.
* Which three causes to check first: domain ID, multicast, subnets.
* When is `ROS_STATIC_PEERS` enough, and when is Zenoh worth a router on every machine?
* Why does losing 1 % of the packets lose nearly 100 % of the large images, and which setting repairs it?
* Why should most topics never leave the robot?

As always to end this article, here is the "***Quote of the Article***":

> **"A distributed system is one in which the failure of a computer you didn't even know existed can render your own computer unusable."** — Leslie Lamport, 1987 [19]

Two ROS 2 machines are already a distributed system. Know which computers are talking, and the silent failures get easier to find.

Cheers

Merwansky

*If this helped, follow me for more on robotics, edge hardware and what it takes to ship them.*

---

## Sources

1. *What is ROS? Robot Operating System !!!* https://just-merwan.medium.com/all-you-need-to-know-to-get-started-with-ros-the-robot-operating-system-a811ed6b9014
2. ROS 2 documentation, *Different ROS 2 middleware vendors* (default, support status, cross-vendor communication). https://docs.ros.org/en/lyrical/Concepts/Intermediate/About-Different-Middleware-Vendors.html
3. J. Martin Losa, *ROS 2 Lyrical Luth and 11 Years of Fast DDS as ROS 2 Default Middleware*, Open Robotics Discourse, 25 May 2026. https://discourse.openrobotics.org/t/ros-2-lyrical-luth-and-11-years-of-fast-dds-as-ros-2-default-middleware/55062
4. ROS 2 documentation, *Release Kilted Kaiju* (rmw_zenoh_cpp is Tier 1). https://docs.ros.org/en/kilted/Releases/Release-Kilted-Kaiju.html
5. ROS 2 documentation, *The ROS_DOMAIN_ID*. https://docs.ros.org/en/lyrical/Concepts/Intermediate/About-Domain-ID.html
6. eProsima, Fast DDS documentation, *Fast DDS over WIFI*. https://fast-dds.docs.eprosima.com/en/latest/fastdds/use_cases/wifi/wifi.html
7. ROS 2 documentation, *Improved Dynamic Discovery* (`ROS_AUTOMATIC_DISCOVERY_RANGE`, `ROS_STATIC_PEERS`). https://docs.ros.org/en/lyrical/Tutorials/Advanced/Improved-Dynamic-Discovery.html
8. Own experiment for this article, 31 December 2026 (ROS 2 Jazzy; Fast DDS 2.14.7, Cyclone DDS 0.10.5, rmw_zenoh_cpp 0.2.13; two containers on a virtual network).
9. rmw_zenoh, README, Jazzy branch (router, connecting hosts, IPv4-only note). https://github.com/ros2/rmw_zenoh/tree/jazzy
10. ROS 2 documentation, *Installation troubleshooting* (multicast test, firewall). https://docs.ros.org/en/jazzy/How-To-Guides/Installation-Troubleshooting.html
11. Clearpath Robotics documentation, *Zenoh*. https://docs.clearpathrobotics.com/docs/ros/networking/ros2_networking/zenoh
12. T. Weaver, *Unconfigured DDS considered harmful to Networks*, Open Robotics Discourse, 20 May 2022. https://discourse.openrobotics.org/t/unconfigured-dds-considered-harmful-to-networks/25689
13. S. Lee, T. Kim, J. Chae and K.-J. Park, *Optimizing ROS 2 Communication for Wireless Robotic Systems*, arXiv:2508.11366, 2025. https://arxiv.org/abs/2508.11366
14. eProsima, Fast DDS documentation, *Large Data mode and Fast DDS over TCP*. https://fast-dds.docs.eprosima.com/en/latest/fastdds/use_cases/tcp/tcp_use_case.html
15. M. F. Ginting et al., *CHORD: Distributed Data-Sharing via Hybrid ROS 1 and 2 for Multi-Robot Exploration of Large-Scale Complex Environments*, IEEE Robotics and Automation Letters 6(3), 2021. https://doi.org/10.1109/LRA.2021.3061393
16. D. Oberacker et al., *MOSAIC: Modular Scalable Autonomy for Intelligent Coordination of Heterogeneous Robotic Teams*, arXiv:2601.23038, 2026. https://arxiv.org/abs/2601.23038
17. L. P. Chovet et al., *Performance Comparison of ROS2 Middlewares for Multi-robot Mesh Networks in Planetary Exploration*, arXiv:2407.03091, 2024. https://arxiv.org/abs/2407.03091
18. D. Mills, *Mastering the Jazzy RMW*, Clearpath Robotics blog, 8 December 2026. https://clearpathrobotics.com/blog/2026/12/mastering-the-jazzy-rmw-a-performance-driven-framework-for-ros-middleware-selection-and-tuning/
19. L. Lamport, *Distribution*, e-mail, 28 May 1987. https://www.microsoft.com/en-us/research/publication/distribution/
20. ROS 2 documentation, *Release Iron Irwini* (new discovery variables). https://docs.ros.org/en/iron/Releases/Release-Iron-Irwini.html
21. W. Eddy (ed.), *RFC 9293: Transmission Control Protocol (TCP)*, IETF, August 2022. https://www.rfc-editor.org/rfc/rfc9293.html
22. J. Postel, *RFC 768: User Datagram Protocol*, IETF, 28 August 1980. https://www.rfc-editor.org/rfc/rfc768.html

_Accessed 2026-12-31 and 2027-01-01._
