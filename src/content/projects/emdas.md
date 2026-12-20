---
name: "EMDAS – Environmental Modelling for Automated Driving and Active Safety"
years: "2015 – 2017"
description: "Flanders Make ICON project towards a self-driving bus: multi-camera and radar perception, an environment model of the road users around the bus, and automated speed control. My part: sensors, calibration, data and low-level sensor fusion."
tags: ["Automated Driving", "Sensor Fusion", "Thermal Imaging", "Perception"]
role: "Research engineer, perception sensors and low-level sensor fusion"
facts:
  - { label: "Type", value: "ICON project (industry–research cooperative), funded by IWT, now VLAIO" }
  - { label: "Duration", value: "April 2015 – June 2017" }
  - { label: "Partners", value: "Flanders Make, Siemens, TomTom, Transport & Mobility Leuven, Ghent University, VDL Bus & Coach, Xenics Infrared Solutions" }
  - { label: "Platform", value: "A bus with automated steering, used as an open research platform" }
youtube: "xGJyBvHTCbI"
gallery:
  - { src: "/papers/figures/2017-pedestrian-detection-tracking.webp", caption: "From the EMDAS-funded ITSC 2017 paper: the side and front cameras, calibrated and registered into one common view, the first step before pedestrian detection and tracking." }
papers: ["2017-pedestrian-detection-tracking"]
links:
  - { label: "Flanders Make project page (archived, 2019)", href: "https://web.archive.org/web/20191031134011/https://www.flandersmake.be/en/projects/video-environmental-modelling-automated-driving-and-active-safety-emdas" }
  - { label: "Project video (Flanders Make, YouTube)", href: "https://www.youtube.com/watch?v=xGJyBvHTCbI" }
  - { label: "Transport & Mobility Leuven: EMDAS", href: "https://www.tmleuven.be/en/project/emdas" }
  - { label: "Ghent University, IPI group", href: "https://ipi.ugent.be/" }
  - { label: "Flanders Make today: autonomous vehicle sensor testing", href: "https://www.flandersmake.be/en/test-infrastructure/autonomous-vehicles-sensor-testing" }
---

## Why this project

A self-driving bus has to understand everything around it: pedestrians, cyclists, cars, traffic signs and lights, by day and by night, in rain and low sun. No single sensor does that reliably. EMDAS studied vehicle automation **with and for Flemish companies**, to prepare them for a market for automated vehicles that was expected to open up within a few years.

## How we approached it

The project started from a bus whose steering was already automated, and added what it needed to handle its speed:

- **Sensors on the bus**: visible-light and HDR cameras, short-wave and long-wave infrared (thermal) cameras, and radar, with positioning and map data.
- **An environment model**: detect and classify traffic signs, lights, pedestrians and other road users, and estimate what they are likely to do next.
- **Automated speed control** on top of that model, balancing safety, energy use and comfort, explored in simulation and controlled tests.
- **Modular safety analysis**: methods to check the safety of the whole chain, part by part.

The bus stayed an open research platform for other Flemish companies afterwards, and EMDAS fed Flanders Make's wider programme on autonomous vehicles.

## My role

I worked on the perception sensors and **low-level sensor fusion**: defining the sensors and where to place them on the bus, calibrating and time-synchronising cameras and radar, collecting visible, HDR and infrared data, and writing the perception requirements. I coordinated the vision work with the image-processing team at Ghent University. That collaboration produced the ITSC 2017 paper on pedestrian detection and tracking that fuses side and front cameras.

## Result

The project closed in June 2017 with an instrumented research bus, a multi-sensor data set and perception, motion-planning and safety-analysis results shared among the partners. Transport & Mobility Leuven used it to compare the road safety of automated and conventional vehicles. The multi-sensor perception and fusion work carried on in my later projects.
