---
title: Why bond prices fall when rates rise
summary: The seesaw between price and yield, and duration as the number that tells you how steep it is.
topic: Finance
date: 2026-12-20
questions:
  - q: Why do bond prices fall when interest rates rise?
    a: A bond's payments are fixed. When new bonds pay more, the old one must become cheaper until its return matches. In formula terms, the same payments are discounted at a higher rate, so they are worth less today.
  - q: What does a modified duration of 7 mean?
    a: If the yield rises by 1 percentage point, the bond's price falls by about 7%. It is an approximation that works best for small changes.
---

**In one line:** a bond's payments are fixed, so when the market demands a higher return, the price has to drop.

## How it works

A bond is worth its future payments, discounted to today:

$$
P = \sum_{t=1}^{n} \frac{C}{(1+y)^t} + \frac{F}{(1+y)^n}
$$

$C$ is the yearly coupon, $F$ the amount repaid at the end, and $y$ the yield. Only $y$ moves with the market. It sits in the denominator, so when it goes up, $P$ goes down.

## Example

A 10-year bond with a face value of ₹1,000 pays 7% a year.

- At a 7% yield it is worth **₹1,000**.
- At an 8% yield it is worth about **₹933**.

A one-point rise costs roughly 7% of the price. The number that captures this is **modified duration**:

$$
\frac{\Delta P}{P} \approx -D_{\text{mod}} \times \Delta y
$$

Longer bonds have higher duration, because more of their money arrives far in the future.

## Common mistake

Treating a government bond as risk-free in every sense. You may be certain to get your money back at the end, and still lose a lot if you have to sell early after rates rise.
