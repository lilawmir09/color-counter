# Color counter

A Persian-first desktop calorie tracker built with Electron. The interface is
right-to-left Persian with the Vazirmatn font embedded, and one click on the EN button
in the top bar switches the whole interface (food names, units and layout) to
left-to-right English and back. The core app works
without an internet connection.

## Features

- Daily dashboard with a calorie ring, remaining/over-target amount, and
  protein, carbohydrate and fat progress bars
- Four meals (breakfast, lunch, dinner, snack), date navigation, and a daily
  water tracker
- A built-in bank of 290 Iranian and world foods and ingredients with
  calories and macros per 100 g, category filters, search and sorting
- Add foods by grams or by practical units (serving, slice, spoon, glass,
  palm, and similar), then edit or delete logged items
- A smart recipe builder: type ingredients in plain Persian
  (for example "۱۵۰ گرم سینه مرغ، ۱۰۰ گرم برنج سفید، یک قاشق روغن زیتون")
  or pick them manually, set the number of servings, and save the result as
  your own food
- A Persian text parser that understands Persian, Arabic and English digits,
  written-out numbers, fractions, and units such as grams, kilos, spoons,
  glasses, servings and pieces, including several foods in one sentence
- Personal targets from the Mifflin-St Jeor equation (BMR and TDEE) with
  lose, maintain, gain, muscle and fully custom calorie/macro goals
- A weekly report with a 7-day calorie chart and macro distribution
- Light and dark themes
- Optional Telegram logging with your own bot: paste your BotFather token in
  the app, enable auto-sync, and send the 6-digit pairing code shown in the
  app from your own Telegram account. After pairing, only your messages are
  accepted and logged; the bot replies with the calories and what remains
  for the day
- Food photos are fetched from Wikipedia/Wikimedia when online and cached;
  offline, each food keeps its emoji tile

## Privacy

Your logs, profile and Telegram token are stored only in the app's local
storage on your own device. There is no account and no server. Network access
is used only for food photos and, if you enable it, your own Telegram bot.

## Install (Windows)

Download `Color-Counter-Setup-1.1.0.exe` from the
[Releases](https://github.com/lilawmir09/color-counter/releases) page and
run it. It installs with one click, puts a **Color counter** icon on your
desktop, and opens the app. No zip to extract and nothing else to set up.
Windows may show a SmartScreen warning because the installer is not code
signed; choose **More info** then **Run anyway** if you trust this release.

## Run from source

Requires Node.js.

```bash
npm install
npm start
```

## Tests

```bash
npm test
```

The test suite exercises the Persian food parser, calorie and macro math,
date handling, HTML escaping, and recovery from corrupted local storage.

## Notes

Nutrition values are estimates for everyday tracking, not medical advice.
## Download (Windows)

Download **Color-counter-windows-x64.zip** from the
[latest release](https://github.com/lilawmir09/color-counter/releases/latest),
extract the zip anywhere, and run **Color counter.exe**. No installation is
needed. Windows may show a SmartScreen warning because the app is unsigned:
click **More info**, then **Run anyway**.

