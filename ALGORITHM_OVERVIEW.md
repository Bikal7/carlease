# Algorithm & Data Usage Overview

This document provides a simplified explanation of the "smart" features in the CarLeaseAI project. It explains how the system uses data to predict car prices and recommend lease values.

## 1. Price Prediction Algorithm (The "Similar Car Finder")

**Goal:** To estimate how much a specific car is worth in the current market.

**How it works (in simple terms):**
Imagine you want to sell your car. To guess its price, you would look for other cars for sale that are just like yours. This algorithm does exactly that, but very fast and with math.

**The Steps:**
1.  **Gather Candidates:** The system looks at all the cars currently in its database.
2.  **Filter:** It keeps only the cars that match the **Brand** (e.g., Toyota) and tries to match the **Model** (e.g., Camry).
3.  **Score Similarity:** It compares each candidate car to *your* car and gives it a "Similarity Score" out of 100.
    *   **Year:** If the manufacturing year is close, it gets more points. (Points are lost for every year of difference).
    *   **Usage (Km Driven):** If the kilometers driven are close, it gets more points.
    *   **Exact Model:** If the model name matches exactly, it gets bonus points.
4.  **Select Top Matches:** It picks the top 10 most similar cars.
5.  **Calculate Price:** Instead of just taking the average, it uses a "Weighted Average". This means the prices of the *most* similar cars count more towards the final result than the prices of the *less* similar cars.

**Data Used:**
*   **Input:** Brand, Model, Year, Km Driven, Fuel Type, Transmission.
*   **Database:** The collection of all other car listings to compare against.

---

## 2. Price Recommendation Algorithm (The "Depreciation Calculator")

**Goal:** To calculate a fair "book value" or recommended price based on theoretical rules, rather than just market comparison.

**How it works (in simple terms):**
This is a rule-based calculator. It starts with the original price of the car and subtracts value for every year it has aged and every kilometer it has been driven. It then adjusts slightly for how rare the car is.

**The Formula:**
1.  **Start:** Begin with the original **Purchase Price** (or a standard base price if unknown).
2.  **Age Depreciation:** The car loses roughly **15% of its value every year**.
3.  **Usage Depreciation:** The car loses an additional **10% value for every 100,000 km** driven.
4.  **Market Adjustment:**
    *   If the car is **Common**, the price stays standard.
    *   If the car is **Rare**, the price is increased slightly (e.g., x1.2).
    *   If the car is **Very Rare**, the price is increased more (e.g., x1.5).
5.  **Safety Cap:** The system ensures the recommended price is never higher than what the car was bought for.

**Data Used:**
*   **Input:** Car Age, Km Run, Purchase Price, Market Availability (Common/Rare).

---

## 3. Deal Quality Classification Algorithm (The "Smart Deal Rater")

**Goal:** To tell you if a car is a "Great Deal", "Fair Deal", or "Overpriced" compared to the market.

**How it works (in simple terms):**
It finds similar cars (using the KNN algorithm) and calculates the average market price. Then it compares the specific car's price to that average.

**The Steps:**
1.  **Find Neighbors:** It uses a **K-Nearest Neighbors (KNN)** algorithm to find the 10 most similar cars based on **Year** and **Kilometers Driven**.
2.  **Calculate Market Average:** It takes the average price of those 10 neighbors.
3.  **Compare & Classify:**
    *   **Great Deal:** Price is **5% lower** than the market average.
    *   **Overpriced:** Price is **5% higher** than the market average.
    *   **Fair Deal:** Price is within +/- 5% of the average.

**Data Used:**
*   **Input:** Brand, Model, Year, Km Driven, Price.
*   **Database:** Historical car listings to find neighbors.

---

## Summary
*   **Prediction** looks at *what others are selling for* (Market approach).
*   **Recommendation** looks at *what the car should theoretically be worth* based on wear and tear (Depreciation approach).
*   **Classification** looks at *how good the deal is* compared to similar cars (Comparative approach).
