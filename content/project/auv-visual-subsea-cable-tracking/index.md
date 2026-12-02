---
author: Ibrahim Fadhil Djauhari
title: "AUV Visual Subsea Cable Tracking"
description: "Developed real-time AUV system for detecting, following, and searching subsea cables"
date: "2025-01-01"
# tags: 
#   - "english"
# language: "english"
thumbnail: "/project/auv-visual-subsea-cable-tracking.jpg"
hideMeta: true
featured: true
weight: 1
landing:
  title: "AUV that finds and follows subsea cables"
  summary: "A real-time system that lets an AUV detect a cable in its camera feed, follow it, and search for it again where it is buried, using a graph-SLAM map of the route. Tested at sea on a Sparus II off Plymouth."
# Plymouth sea-trial video: replace todo with the YouTube URL. Until then the still shows without a play label.
video: todo
gallery:
  - src: cable-plymouth-deck.jpg
    alt: "Ibrahim on deck with the Sparus II AUV before a sea trial off Plymouth"
  - src: cable-seabed.jpg
    alt: "Seabed images with an orange cable visible"
  - src: cable-route-map.jpg
    alt: "Graph-SLAM cable route update diagram"
  - src: cable-towing-tank.jpg
    alt: "Ibrahim with the AUV at the towing tank"
facts:
  - value: "60%"
    label: "of a 110 m cable observed at sea"
  - value: "2 × 4"
    label: "days of sea trials"
  - value: "3"
    label: "papers, incl. a Q1 journal"
# outputs: kind, text, doi. A value of todo stays hidden on the live site.
outputs:
  - kind: "Journal · Q1"
    text: todo
    doi: todo
  - kind: "IEEE UT 2025"
    text: "Subsea Cable Search and Path Estimation Using Graph SLAM for AUV-Based Inspection."
    doi: "https://doi.org/10.1109/UT61067.2025.10947380"
  - kind: "IEEE AUV 2024"
    text: "Real-time Subsea Communication Cable Detection for AUV-based Inspection."
    doi: "https://doi.org/10.1109/AUV61864.2024.11030782"
---

This research project is done with the [Ocean Perception Lab](https://www.oceanperception.com) at the University of Southampton. The cover image shows how an AUV can update its estimation of the cable map based on new observations [^1].

Our research focuses on developing a comprehensive, real-time system for an Autonomous Underwater Vehicle (AUV) to efficiently search for, detect, and follow subsea communication cables. Given that these cables form the backbone of global data transmission and are vulnerable to damage, our goal is to create a robust inspection method that can handle the significant challenges of the deep-sea environment, such as high uncertainty in cable location, the featureless nature of the cables, and instances where the cable is buried or obscured. Our integrated system allows an AUV to not only track a visible cable using visual data but also to intelligently search for and relocate the cable after losing contact, making long-distance autonomous inspection missions feasible.

The system combines two key innovations. The first is a real-time visual detection and following algorithm that processes images from an onboard camera[^2]. We utilize advanced machine learning classifiers, specifically GeoCLR, which has proven effective at identifying the cable in seafloor imagery with a low rate of false positives. When the cable is detected, the algorithm computes its position and orientation to generate immediate navigational waypoints for the AUV to follow it closely. The second component is a novel search and path estimation method for when the cable is not visible, due to being buried or outside the camera's view [^3]. This system employs a graph-based Simultaneous Localisation and Mapping (SLAM) approach, which continually updates a map of the cable's route and its uncertainty based on successful observations. This updated map then guides a systematic zig-zag search pattern, significantly improving the AUV's ability to relocate the cable efficiently.

To address the challenge of matching sensor observations to the featureless cable, we introduced a cable-relative coordinate frame that allows for reliable data association within the SLAM framework. We have rigorously tested our system through simulations using real-world cable routes from surveys off the coast of Oregon and Plymouth. These simulations have demonstrated that our method can consistently observe over 66% of a cable's remaining length even with numerous buried sections and significant initial route uncertainty. During field-tests at sea, the system succesfully observed 60% of a 110-m cable path.

[^1]: Thornton, Blair, Bodenmann, Adrian, Massot Campos, Miguel, Simmons, Samuel, Gourvenec, Susan, White, David, Bennets, Tom and Newborough, Darryl (2024) Autonomous robotic monitoring of subsea communication cables. Underwater Defence Technology 2024. 09 - 11 Apr 2024.

[^2]: A. Bodenmann, I. F. Djauhari, J. Devgon and B. Thornton, "Real-time Subsea Communication Cable Detection for AUV-based Inspection," 2024 IEEE/OES Autonomous Underwater Vehicles Symposium (AUV), Boston, MA, USA, 2024, pp. 1-6, doi: 10.1109/AUV61864.2024.11030782.

[^3]: I. F. Djauhari, A. Bodenmann, S. Simmons and B. Thornton, "Subsea Cable Search and Path Estimation Using Graph SLAM for AUV-Based Inspection," 2025 IEEE Underwater Technology (UT), Taipei, Taiwan, 2025, pp. 1-6, doi: 10.1109/UT61067.2025.10947380.