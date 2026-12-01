---
title: "SQL 窗口函数入门"
date: 2026-10-27
tags:
  - 大数据
description: "用练习表理解 ROW_NUMBER、RANK、SUM OVER 与 LAG，以及窗口函数和 GROUP BY 的区别。"
cover: "/covers/sql-window-functions.jpg"
---

窗口函数是 SQL 分析里非常重要的一块。它不改变原始行数，却能在一组相关行上做排名、累计和对比。这篇用一份学习记录表把常见用法串起来。

## 一、准备一张练习表

```sql
CREATE TABLE study_log (
    id          BIGINT,
    student     VARCHAR(32),
    study_date  DATE,
    subject     VARCHAR(32),
    minutes     INT
);

INSERT INTO study_log VALUES
(1, 'pumpkin', '2026-10-01', '大数据', 90),
(2, 'pumpkin', '2026-10-02', 'Web开发', 120),
(3, 'pumpkin', '2026-10-03', '大数据', 60),
(4, 'pumpkin', '2026-10-04', '计算机网络', 80),
(5, 'pumpkin', '2026-10-05', '大数据', 150),
(6, 'luna',    '2026-10-01', 'Web开发', 100),
(7, 'luna',    '2026-10-03', 'Web开发', 70),
(8, 'luna',    '2026-10-05', '计算机网络', 90);
```

> 目标：在不聚合掉明细行的前提下，得到“每个学生每天学了多少、排第几、累计多少”。

## 二、窗口函数的基本结构

```sql
函数名() OVER (
    PARTITION BY 分组列
    ORDER BY 排序列
    ROWS BETWEEN ... AND ...
)
```

`PARTITION BY` 决定窗口范围，`ORDER BY` 决定窗口内的顺序。没有 `ORDER BY` 时，很多排序类函数的结果没有意义。

## 三、排名：ROW_NUMBER 与 RANK

```sql
SELECT
    student,
    study_date,
    minutes,
    ROW_NUMBER() OVER (PARTITION BY student ORDER BY minutes DESC) AS rn,
    RANK()       OVER (PARTITION BY student ORDER BY minutes DESC) AS rnk,
    DENSE_RANK() OVER (PARTITION BY student ORDER BY minutes DESC) AS dense_rnk
FROM study_log
ORDER BY student, minutes DESC;
```

三者的区别：

| 函数 | 相同值时 | 后续名次 |
| --- | --- | --- |
| `ROW_NUMBER` | 依次编号 | 连续 |
| `RANK` | 名次相同 | 跳号 |
| `DENSE_RANK` | 名次相同 | 不跳号 |

如果只想取每个学生时长最长的一条：

```sql
WITH ranked AS (
    SELECT
        student,
        study_date,
        subject,
        minutes,
        ROW_NUMBER() OVER (
            PARTITION BY student
            ORDER BY minutes DESC, study_date ASC
        ) AS rn
    FROM study_log
)
SELECT student, study_date, subject, minutes
FROM ranked
WHERE rn = 1;
```

窗口函数不能直接写在 `WHERE` 里，需要先用 CTE 或子查询包一层，这是很常见的限制。

## 四、累计：SUM OVER

```sql
SELECT
    student,
    study_date,
    minutes,
    SUM(minutes) OVER (
        PARTITION BY student
        ORDER BY study_date
        ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW
    ) AS running_total
FROM study_log
ORDER BY student, study_date;
```

`ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW` 明确表示“从分组第一行累计到当前行”。不写窗口帧时，有些数据库会默认使用 `RANGE`，结果在日期重复时可能不同，建议写清楚。

## 五、对比：LAG 与 LEAD

```sql
SELECT
    student,
    study_date,
    minutes,
    LAG(minutes, 1) OVER (
        PARTITION BY student ORDER BY study_date
    ) AS prev_minutes,
    minutes - LAG(minutes, 1) OVER (
        PARTITION BY student ORDER BY study_date
    ) AS diff
FROM study_log
ORDER BY student, study_date;
```

`LAG` 取上一行，`LEAD` 取下一行。做同比、环比、连续登录分析时非常好用。

## 六、窗口函数 vs GROUP BY

- `GROUP BY` 会把多行压缩成一行，适合汇总。
- 窗口函数保留明细行，在每一行旁边增加计算结果，适合排名、占比和累计。

例如计算每个人每天的学习时长占个人总时长的比例：

```sql
SELECT
    student,
    study_date,
    minutes,
    ROUND(
        minutes * 100.0 / SUM(minutes) OVER (PARTITION BY student),
        2
    ) AS percent_of_person
FROM study_log
ORDER BY student, study_date;
```

## 七、常见错误

### 在 WHERE 中直接使用窗口函数

错误写法：

```sql
SELECT * FROM study_log
WHERE ROW_NUMBER() OVER (PARTITION BY student ORDER BY minutes DESC) = 1;
```

正确方式是用 CTE 包一层后再过滤。

### 忘记 PARTITION BY

漏掉分组会让排名变成全表排名，而不是每个学生内部排名。写完后先看一眼结果是否符合业务语义。

### 排序字段不稳定

如果排序字段有重复值，`ROW_NUMBER` 的结果可能不稳定。补充一个唯一列作为第二排序键，能让结果可复现。

## 八、小结

窗口函数的核心是“在保留明细的同时做组内计算”。先把 `PARTITION BY` 和窗口帧想清楚，再选择 `ROW_NUMBER`、`SUM`、`LAG` 等函数，通常就能把复杂需求拆开。

下一步我准备用这份练习数据做一版按周聚合的学习报告，再对比 Hive SQL 与 MySQL 的差异。
