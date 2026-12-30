/* ============================================================
   houdlin 农历 / 节日 / 节气（1900-2100）
   暴露 window.Lunar，供首页日历卡片与 calendar.html 共用
   ============================================================ */
(function () {
  "use strict";

  /* 农历数据表（1900-2100），每项编码当年农历信息：
     bit15-4 大小月（1=30 天，0=29 天），bit3-0 闰月月份（0 无闰月） */
  var lunarInfo = [
    0x04bd8,0x04ae0,0x0a570,0x054d5,0x0d260,0x0d950,0x16554,0x056a0,0x09ad0,0x055d2,
    0x04ae0,0x0a5b6,0x0a4d0,0x0d250,0x1d255,0x0b540,0x0d6a0,0x0ada2,0x095b0,0x14977,
    0x04970,0x0a4b0,0x0b4b5,0x06a50,0x06d40,0x1ab54,0x02b60,0x09570,0x052f2,0x04970,
    0x06566,0x0d4a0,0x0ea50,0x06e95,0x05ad0,0x02b60,0x186e3,0x092e0,0x1c8d7,0x0c950,
    0x0d4a0,0x1d8a6,0x0b550,0x056a0,0x1a5b4,0x025d0,0x092d0,0x0d2b2,0x0a950,0x0b557,
    0x06ca0,0x0b550,0x15355,0x04da0,0x0a5b0,0x14573,0x052b0,0x0a9a8,0x0e950,0x06aa0,
    0x0aea6,0x0ab50,0x04b60,0x0aae4,0x0a570,0x05260,0x0f263,0x0d950,0x05b57,0x056a0,
    0x096d0,0x04dd5,0x04ad0,0x0a4d0,0x0d4d4,0x0d250,0x0d558,0x0b540,0x0b5a0,0x195a6,
    0x095b0,0x049b0,0x0a974,0x0a4b0,0x0b27a,0x06a50,0x06d40,0x0af46,0x0ab60,0x09570,
    0x04af5,0x04970,0x064b0,0x074a3,0x0ea50,0x06b58,0x05ac0,0x0ab60,0x096d5,0x092e0,
    0x0c960,0x0d954,0x0d4a0,0x0da50,0x07552,0x056a0,0x0abb7,0x025d0,0x092d0,0x0cab5,
    0x0a950,0x0b4a0,0x0baa4,0x0ad50,0x055d9,0x04ba0,0x0a5b0,0x15176,0x052b0,0x0a930,
    0x07954,0x06aa0,0x0ad50,0x05b52,0x04b60,0x0a6e6,0x0a4e0,0x0d260,0x0ea65,0x0d530,
    0x05aa0,0x076a3,0x096d0,0x04bd7,0x04ad0,0x0a4d0,0x1d0b6,0x0d250,0x0d520,0x0dd45,
    0x0b5a0,0x056d0,0x055b2,0x049b0,0x0a577,0x0a4b0,0x0aa50,0x1b255,0x06d20,0x0ada0,
    0x14b63,0x09370,0x049f8,0x04970,0x064b0,0x168a6,0x0ea50,0x06b20,0x1a6c4,0x0aae0,
    0x0a2e0,0x0d2e3,0x0c960,0x0d557,0x0d4a0,0x0da50,0x05d55,0x056a0,0x0a6d0,0x055d4,
    0x052d0,0x0a9b8,0x0a950,0x0b4a0,0x0b6a6,0x0ad50,0x055a0,0x0aba4,0x0a5b0,0x052b0,
    0x0b273,0x06930,0x07337,0x06aa0,0x0ad50,0x14b55,0x04b60,0x0a570,0x054e4,0x0d160,
    0x0e968,0x0d520,0x0daa0,0x16aa6,0x056d0,0x04ae0,0x0a9d4,0x0a2d0,0x0d150,0x0f252,
    0x0d520
  ];

  var Gan = ["甲","乙","丙","丁","戊","己","庚","辛","壬","癸"];
  var Zhi = ["子","丑","寅","卯","辰","巳","午","未","申","酉","戌","亥"];
  var Animals = ["鼠","牛","虎","兔","龙","蛇","马","羊","猴","鸡","狗","猪"];
  var CnMonth = ["正","二","三","四","五","六","七","八","九","十","冬","腊"];
  var nStr1 = ["日","一","二","三","四","五","六","七","八","九","十"];
  var nStr2 = ["初","十","廿","卅"];
  var Weekday = ["日","一","二","三","四","五","六"];

  /* 24 节气（按 1900-01-06 02:05 起的分钟偏移） */
  var sTermInfo = [0,21208,42467,63836,85337,107014,128867,150921,173149,195551,218072,240693,263343,285989,308563,331033,353350,375494,397447,419210,440795,462224,483532,504758];
  var sTermNames = ["小寒","大寒","立春","雨水","惊蛰","春分","清明","谷雨","立夏","小满","芒种","夏至","小暑","大暑","立秋","处暑","白露","秋分","寒露","霜降","立冬","小雪","大雪","冬至"];

  /* 公历节日（月-日） */
  var solarFestival = {
    "1-1":"元旦","2-14":"情人节","3-8":"妇女节","3-12":"植树节",
    "4-1":"愚人节","5-1":"劳动节","5-4":"青年节","6-1":"儿童节",
    "7-1":"建党节","8-1":"建军节","9-10":"教师节","10-1":"国庆节",
    "12-24":"平安夜","12-25":"圣诞节"
  };
  /* 农历节日（月-日，key 用月份序号） */
  var lunarFestival = {
    "1-1":"春节","1-15":"元宵节","2-2":"龙抬头","5-5":"端午节",
    "7-7":"七夕节","7-15":"中元节","8-15":"中秋节","9-9":"重阳节",
    "12-8":"腊八节","12-23":"小年"
  };

  function leapMonth(y) { return lunarInfo[y - 1900] & 0xf; }
  function leapDays(y) {
    if (leapMonth(y)) return (lunarInfo[y - 1900] & 0x10000) ? 30 : 29;
    return 0;
  }
  function monthDays(y, m) { return (lunarInfo[y - 1900] & (0x10000 >> m)) ? 30 : 29; }
  function yearDays(y) {
    var i, sum = 348;
    for (i = 0x8000; i > 0x8; i >>= 1) sum += (lunarInfo[y - 1900] & i) ? 1 : 0;
    return sum + leapDays(y);
  }

  /* 公历 → 农历 */
  function solarToLunar(y, m, d) {
    var offset = (Date.UTC(y, m - 1, d) - Date.UTC(1900, 0, 31)) / 86400000;
    var i, temp = 0, ly;
    for (i = 1900; i < 2101 && offset > 0; i++) { temp = yearDays(i); offset -= temp; }
    if (offset < 0) { offset += temp; i--; }
    ly = i;
    var isLeap = false;
    var lm = leapMonth(ly);
    for (i = 1; i < 13 && offset > 0; i++) {
      if (lm > 0 && i === (lm + 1) && !isLeap) { --i; isLeap = true; temp = leapDays(ly); }
      else { temp = monthDays(ly, i); }
      if (isLeap && i === (lm + 1)) isLeap = false;
      offset -= temp;
    }
    if (offset === 0 && lm > 0 && i === lm + 1) {
      if (isLeap) { isLeap = false; }
      else { isLeap = true; --i; }
    }
    if (offset < 0) { offset += temp; --i; }
    return { year: ly, month: i, day: offset + 1, leap: isLeap };
  }

  /* 农历日名称：初六 / 廿六 / 三十 */
  function dayName(d) {
    if (d === 10) return "初十";
    if (d === 20) return "二十";
    if (d === 30) return "三十";
    return nStr2[Math.floor(d / 10)] + nStr1[d % 10];
  }

  /* 农历月名称：正月 / 腊月，闰月前缀 */
  function monthName(m, leap) {
    return (leap ? "闰" : "") + CnMonth[m - 1] + "月";
  }

  /* 干支纪年：1984 = 甲子 */
  function ganzhiYear(y) {
    var idx = ((y - 1984) % 60 + 60) % 60;
    return Gan[idx % 10] + Zhi[idx % 12];
  }
  function zodiac(y) {
    return Animals[(((y - 1984) % 12) + 12) % 12];
  }

  /* 某年第 n 个节气（0=小寒 … 23=冬至）的日期对象 */
  function termDate(y, n) {
    var ms = 31556925974.7 * (y - 1900) + sTermInfo[n] * 60000 + Date.UTC(1900, 0, 6, 2, 5);
    return new Date(ms);
  }

  /* 某公历日（y,m,d）的农历节日名，含除夕；无则返回空字符串 */
  function lunarFestivalOf(y, m, d) {
    var l = solarToLunar(y, m, d);
    if (l.leap) return "";
    if (l.month === 12 && l.day === monthDays(l.year, 12)) return "除夕";
    return lunarFestival[l.month + "-" + l.day] || "";
  }

  /* 某公历日的节气名；无则空 */
  function termNameOf(y, m, d) {
    for (var n = 0; n < 24; n++) {
      var t = termDate(y, n);
      if (t.getUTCMonth() + 1 === m && t.getUTCDate() === d) return sTermNames[n];
    }
    return "";
  }

  /* 汇总某公历日全部节日（公历节日 + 农历节日 + 节气） */
  function festivalsOf(y, m, d) {
    var out = [];
    var sf = solarFestival[m + "-" + d];
    var lf = lunarFestivalOf(y, m, d);
    var tf = termNameOf(y, m, d);
    if (sf) out.push(sf);
    if (lf) out.push(lf);
    if (tf) out.push(tf);
    return out;
  }

  /* 星期几（中文）：0=日 */
  function weekdayName(y, m, d) {
    return Weekday[new Date(y, m - 1, d).getDay()];
  }

  window.Lunar = {
    solarToLunar: solarToLunar,
    dayName: dayName,
    monthName: monthName,
    ganzhiYear: ganzhiYear,
    zodiac: zodiac,
    festivalsOf: festivalsOf,
    lunarFestivalOf: lunarFestivalOf,
    termNameOf: termNameOf,
    weekdayName: weekdayName,
    monthDays: function (y, m) { return new Date(y, m, 0).getDate(); }
  };
})();
