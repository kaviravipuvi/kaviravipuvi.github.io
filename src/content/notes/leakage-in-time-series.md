---
title: The forecast that was too good
summary: How future information sneaks into a time series model, and how to keep it out.
topic: Machine Learning
date: 2026-12-21
questions:
  - q: What is data leakage in time series forecasting?
    a: The model is trained or tested with information that would not have been available when the forecast was made. Results look excellent in testing and fall apart in real use.
  - q: Why shouldn't you use a random train/test split on time series?
    a: Neighbouring points are similar, so a random split puts near-copies of the test points in the training set. Train on the past and test on a later period, ideally several times with a moving cut-off.
---

**In one line:** if a feature would not exist at the moment you make the forecast, the model must not see it.

## How it sneaks in

- **Random splits.** Tuesday 14:00 is in the test set while Tuesday 13:00 and 15:00 are in training.
- **Scaling before splitting.** The mean and standard deviation were computed using the future.
- **Lags that are too short.** You forecast 24 hours ahead but use the value from one hour before the target.
- **Actuals instead of forecasts.** You train on measured weather, but in real use you only have a weather forecast.

## How to keep it out

For every feature, ask: *at the time I press run, do I have this number?*

```python
horizon = 24
df["lag_24"] = df["price"].shift(horizon)      # known when forecasting 24 h ahead
df["lag_1"]  = df["price"].shift(1)            # leak: not known yet
```

Then test the way you will use it. Train up to a date, forecast the next stretch, move the date forward, and repeat.

## Common mistake

Celebrating. If a model beats a simple baseline by a surprising amount, look for a leak before you look for a promotion. Always compare with a naive forecast, such as the same hour last week.
