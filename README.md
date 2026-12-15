# 🚦 Traffic-R1 Edge

### Smarter Roads. Powered by Your Smartphone.

![Hackathon](https://img.shields.io/badge/iQOO-Builders_Cup_2026-F5C518?style=for-the-badge)
![Track](https://img.shields.io/badge/Track-Open_Innovation-8B5CF6?style=for-the-badge)
![Status](https://img.shields.io/badge/Status-Concept_Prototype-00E676?style=for-the-badge)
![AI](https://img.shields.io/badge/Technology-Edge_AI-00D9FF?style=for-the-badge)

---

## 🚀 Live Interactive Prototype

[![Launch Prototype](https://img.shields.io/badge/Launch-Live_Prototype-00D9FF?style=for-the-badge&logo=streamlit&logoColor=white)](https://traffic-r1-edge-iqoo-hackthon.streamlit.app/)

**Live Application:** https://traffic-r1-edge-iqoo-hackthon.streamlit.app/

Experience our interactive mobile-first traffic intelligence concept through the deployed prototype.

> The current application is an early-stage concept prototype. Vehicle detection outputs and emergency priority scenarios are simulated. Actual computer vision model training and on-device AI integration are planned for the prototype development phase.

---

## 📌 Project Overview

**Traffic-R1 Edge** is a smartphone-powered adaptive traffic intelligence system designed to transform ordinary smartphones into portable AI-powered traffic monitoring stations.

The proposed system combines computer vision, smartphone cameras, GPS, edge AI and adaptive decision-making to enable affordable, intelligent traffic monitoring without relying entirely on expensive dedicated infrastructure.

**Hackathon:** iQOO Builders Cup – India Edition

**Track:** Open Innovation

---

## 🎯 Problem Statement

Urban and semi-urban regions in India face significant traffic management challenges due to:

- Fixed-duration traffic signals.
- Increasing traffic congestion.
- Expensive intelligent surveillance infrastructure.
- Unnecessary vehicle waiting time.
- Increased fuel consumption and carbon emissions.
- Limited real-time traffic intelligence.
- Infrastructure limitations in Tier-2 and Tier-3 cities.

Traditional intelligent traffic management systems often depend on dedicated CCTV networks, centralized computing and continuous internet connectivity, making widespread adoption expensive.

Traffic-R1 Edge aims to address these challenges using existing smartphone hardware and lightweight artificial intelligence.

---

## 💡 Proposed Solution

Traffic-R1 Edge transforms a smartphone into an intelligent traffic monitoring and decision-support device.

Using live camera footage, GPS and lightweight computer vision models, the proposed application will:

- Detect and classify vehicles.
- Track vehicles across multiple frames.
- Estimate traffic density and queue lengths.
- Identify congestion patterns.
- Recommend adaptive traffic signal timings.
- Support emergency vehicle prioritization.
- Provide location-specific traffic intelligence.
- Generate privacy-focused traffic analytics.

The system is designed to perform core AI inference directly on the smartphone, reducing dependency on cloud infrastructure.

---

## ✨ Key Features

| Feature | Description |
|---|---|
| Real-Time Vehicle Detection | Detect vehicles using smartphone camera footage |
| Vehicle Tracking | Track and count individual vehicles |
| Adaptive Signal Intelligence | Recommend signal timings based on traffic demand |
| Traffic Density Estimation | Analyze congestion and vehicle queues |
| Emergency Vehicle Priority | Demonstrate priority recommendations for emergency vehicles |
| Edge AI | Planned on-device machine learning inference |
| GPS Intelligence | Location-specific junction monitoring |
| Offline Processing | Reduce dependency on continuous internet connectivity |
| Traffic Analytics | Visualize vehicle distribution and traffic patterns |
| Interactive Simulation | Compare fixed-time and adaptive signal strategies |

---

## 📱 Why Smartphone-First?

Unlike conventional traffic management systems, Traffic-R1 Edge positions the smartphone as the core sensing and computing device.

| Smartphone Capability | Application |
|---|---|
| Camera | Vehicle detection and traffic monitoring |
| GPS | Junction identification and location intelligence |
| Mobile Processor | On-device AI inference |
| Local Storage | Traffic history and monitoring records |
| Mobile Display | Real-time visualization and recommendations |
| Network Connectivity | Optional sharing of aggregate traffic statistics |

This approach aims to reduce infrastructure costs while improving accessibility, portability and scalability.

---

## 🧠 Artificial Intelligence Architecture

The proposed AI pipeline consists of:

1. Real-time smartphone camera input.
2. Video frame preprocessing.
3. Lightweight YOLO-based vehicle detection.
4. Multi-object tracking and vehicle counting.
5. Traffic density and queue estimation.
6. Adaptive decision-making.
7. Signal timing recommendations.
8. Real-time mobile visualization.

### Proposed Vehicle Categories

- Car
- Bus
- Truck
- Motorcycle
- Auto-rickshaw

The model will be adapted to heterogeneous Indian traffic conditions.

---

## 🏗️ System Architecture

**Smartphone Camera + GPS**

↓

**Frame Acquisition and Preprocessing**

↓

**YOLO-Based Vehicle Detection**

↓

**Vehicle Tracking and Counting**

↓

**Traffic Density and Queue Estimation**

↓

**Adaptive Decision Engine**

↓

**Signal Recommendations**

↓

**Mobile Dashboard and Traffic Analytics**

The system is intended as a traffic monitoring and decision-support platform. Direct control of public traffic signals would require additional safety validation and authorization.

---

## ⚙️ Technology Stack

### Current Concept Prototype

| Component | Technology |
|---|---|
| Frontend | React |
| Programming Language | TypeScript |
| Build Tool | Vite |
| Styling | Tailwind CSS |
| Deployment Wrapper | Python and Streamlit |
| Hosting | Streamlit Community Cloud |
| Version Control | Git and GitHub |

### Proposed AI and Mobile Implementation

| Component | Technology |
|---|---|
| Programming | Python |
| Computer Vision | OpenCV |
| Object Detection | YOLOv8n |
| Deep Learning | PyTorch |
| Object Tracking | ByteTrack |
| Model Training | Google Colab |
| Mobile Inference | TensorFlow Lite / LiteRT |
| Mobile Application | Flutter |
| Local Database | SQLite |
| Traffic Evaluation | Simulation-based benchmarking |

---

## 📊 Proposed Dataset and Model Training

The vehicle detection model will be developed using publicly available annotated traffic
