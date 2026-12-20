---
name: "GPoS – GPS Positioning"
years: "2013 – 2016"
description: "Flanders Make research project on accurate, affordable and robust vehicle positioning, fusing GPS with inertial sensors and cameras. My part: visual odometry with a ground-facing camera."
tags: ["Localisation", "Visual Odometry", "Sensor Fusion", "Automotive"]
role: "Research engineer, camera-based localisation (2015 – 2016)"
facts:
  - { label: "Full name", value: "GPS Positioning (GPoS)" }
  - { label: "Type", value: "Flanders Make research project with Flemish industrial partners" }
  - { label: "Duration", value: "2013 – 2016" }
  - { label: "Focus", value: "Position and motion of vehicles from sensors that are cheap or already on board" }
youtube: "A5JWvlK0baU"
gallery:
  - { src: "/papers/figures/2017-visual-odometry-fourier.webp", caption: "From the GPoS-funded paper: visual odometry from a ground-facing camera, using the Fourier transform to find the shift between consecutive images." }
papers: ["2017-visual-odometry-fourier"]
links:
  - { label: "Flanders Make project page (archived, 2017)", href: "https://web.archive.org/web/20170412151737/http://www.flandersmake.be/en/projects/gps-positioning-gpos" }
  - { label: "Project video (Flanders Make, YouTube)", href: "https://www.youtube.com/watch?v=A5JWvlK0baU" }
  - { label: "Paper: Journal of Real-Time Image Processing (Springer, 2017)", href: "https://link.springer.com/article/10.1007/s11554-017-0706-3" }
  - { label: "Talk: Visual odometry with a ground-facing camera (Wireless Community, Dec 2015)", href: "https://www.wirelesscommunity.be/presentations/visual-odometry-with-ground-facing-camera/" }
  - { label: "Flanders Make today: situational self-awareness technologies", href: "https://www.flandersmake.be/en/technologies/situational-self-awareness-technologies" }
---

## Why this project

Driver-assistance and safety systems need to know exactly where a vehicle is and how it moves. GPS alone drifts, jumps or drops out under bridges, between buildings and in bad weather, and high-end navigation hardware is too expensive for most vehicles. GPoS set out to get an accurate, reliable and robust position **from sensors that are cheap or already in the car**: GPS, accelerometers and gyroscopes, and cameras.

## How we approached it

The team fused complementary measurements, each covering the others' weak spots:

- **Satellite positioning** for absolute position when the sky is visible.
- **Inertial sensors and vehicle models** for smooth short-term motion.
- **Cameras**, both looking ahead at visual beacons and map features, and looking down at the road.
- **Sensor fusion** to combine them into one position and motion estimate, with map information on top.

## My role

I worked on camera-based localisation, mainly **visual odometry with a ground-facing camera**. The camera looks straight down at the road or floor, and the Fourier transform gives the shift and rotation between consecutive images, so the vehicle's motion follows without relying on wheel speed. That makes it immune to wheel slip and usable on floors with no distinct visual features. I worked on the method, the camera calibration, data collection and evaluation against ground truth, and fed the results into the fusion work and the partner demonstrations.

## Result

The ground-facing-camera method was tested on several experimental platforms, including a successful loop-closing test, and published in the *Journal of Real-Time Image Processing* (2017). I also presented it at the Wireless Community in December 2015. Positioning, sensor fusion and visual odometry became a thread through my later work, from UWB-based localisation to visual SLAM in [ALARMM](../alarmm/).
