---
title: "Hadoop MapReduce 词频统计"
date: 2026-11-18
tags:
  - 大数据
description: "用 WordCount 走通 HDFS、Mapper、Reducer 与 Job 提交，记录常见路径和类型问题。"
cover: "/covers/hadoop-mapreduce-wordcount.jpg"
---

WordCount 看起来像大数据课的第一道“Hello World”，但真正把它从本地跑通到集群，会遇到不少课本上不会展开的细节。这篇记录我这次练习的完整路径和踩坑。

## 一、先确认环境真的可用

在写代码之前，先确认 Hadoop 的伪分布式环境正常，避免把环境问题误判成代码问题。

```shell
# 查看 Hadoop 版本
hadoop version

# 启动 HDFS 与 YARN
start-dfs.sh
start-yarn.sh

# jps 应能看到 NameNode / DataNode / ResourceManager / NodeManager
jps
```

如果 `jps` 里缺少关键进程，先看 `logs` 下的日志，不要急着改 Java 代码。

> 我的经验：先把 HDFS 上传、下载跑通，再进入 MapReduce。这样出错时排查范围会小很多。

## 二、准备输入数据

本地新建一个文本文件，上传到 HDFS。输入目录不存在时 Hadoop 会直接报错，所以这一步要明确。

```shell
mkdir -p input
printf "hello hadoop\nhello mapreduce\nbig data practice\n" > input/words.txt

hdfs dfs -mkdir -p /user/pumpkin/wordcount/input
hdfs dfs -put input/words.txt /user/pumpkin/wordcount/input/
hdfs dfs -ls /user/pumpkin/wordcount/input
```

## 三、Mapper 与 Reducer

### 3.1 Mapper

Mapper 的输入是“行偏移量 + 一行文本”，输出是 `(单词, 1)`。这里最容易犯的错是 `map` 方法签名和泛型写错。

```java
import java.io.IOException;
import java.util.StringTokenizer;

import org.apache.hadoop.io.IntWritable;
import org.apache.hadoop.io.LongWritable;
import org.apache.hadoop.io.Text;
import org.apache.hadoop.mapreduce.Mapper;

public class WordCountMapper extends Mapper<LongWritable, Text, Text, IntWritable> {

    private final Text word = new Text();
    private static final IntWritable ONE = new IntWritable(1);

    @Override
    protected void map(LongWritable key, Text value, Context context)
            throws IOException, InterruptedException {
        String line = value.toString().toLowerCase().trim();
        if (line.isEmpty()) {
            return;
        }

        StringTokenizer tokenizer = new StringTokenizer(line, " \t\n\r\f,.!?;:\"'()[]{}");
        while (tokenizer.hasMoreTokens()) {
            word.set(tokenizer.nextToken());
            context.write(word, ONE);
        }
    }
}
```

### 3.2 Reducer

Reducer 会收到按 key 分组后的迭代器，把计数累加后写出。

```java
import java.io.IOException;

import org.apache.hadoop.io.IntWritable;
import org.apache.hadoop.io.Text;
import org.apache.hadoop.mapreduce.Reducer;

public class WordCountReducer extends Reducer<Text, IntWritable, Text, IntWritable> {

    private final IntWritable result = new IntWritable();

    @Override
    protected void reduce(Text key, Iterable<IntWritable> values, Context context)
            throws IOException, InterruptedException {
        int sum = 0;
        for (IntWritable value : values) {
            sum += value.get();
        }
        result.set(sum);
        context.write(key, result);
    }
}
```

### 3.3 Driver

Driver 负责配置 Job、设置 Mapper / Reducer 类型以及输入输出路径。

```java
import org.apache.hadoop.conf.Configuration;
import org.apache.hadoop.fs.Path;
import org.apache.hadoop.io.IntWritable;
import org.apache.hadoop.io.Text;
import org.apache.hadoop.mapreduce.Job;
import org.apache.hadoop.mapreduce.lib.input.FileInputFormat;
import org.apache.hadoop.mapreduce.lib.output.FileOutputFormat;

public class WordCountDriver {
    public static void main(String[] args) throws Exception {
        if (args.length != 2) {
            System.err.println("Usage: WordCountDriver <input> <output>");
            System.exit(2);
        }

        Configuration conf = new Configuration();
        Job job = Job.getInstance(conf, "word count");
        job.setJarByClass(WordCountDriver.class);

        job.setMapperClass(WordCountMapper.class);
        job.setCombinerClass(WordCountReducer.class);
        job.setReducerClass(WordCountReducer.class);

        job.setMapOutputKeyClass(Text.class);
        job.setMapOutputValueClass(IntWritable.class);
        job.setOutputKeyClass(Text.class);
        job.setOutputValueClass(IntWritable.class);

        FileInputFormat.addInputPath(job, new Path(args[0]));
        FileOutputFormat.setOutputPath(job, new Path(args[1]));

        System.exit(job.waitForCompletion(true) ? 0 : 1);
    }
}
```

## 四、提交任务

```shell
# 输出目录必须不存在，否则 Hadoop 会拒绝覆盖
hdfs dfs -rm -r -f /user/pumpkin/wordcount/output

hadoop jar wordcount.jar WordCountDriver \
  /user/pumpkin/wordcount/input \
  /user/pumpkin/wordcount/output

# 查看结果
hdfs dfs -cat /user/pumpkin/wordcount/output/part-r-00000
```

结果会按单词字典序输出，例如：

```text
big     1
data    1
hadoop  1
hello   2
mapreduce 1
practice 1
```

## 五、踩过的坑

### 输出目录已存在

`FileOutputFormat` 默认会检查输出目录，存在就抛 `FileAlreadyExistsException`。这不是程序崩溃，而是 Hadoop 的保护机制。删除旧目录或换一个新路径即可。

### 类型不匹配

Mapper 输出类型必须与 `setMapOutputKeyClass` / `setMapOutputValueClass` 一致，否则任务会在运行期报类型转换错误。编译期不一定会提示。

### 本地模式与集群模式混淆

如果 `Configuration` 没有加载集群配置，任务可能跑在本地 `LocalJobRunner`，看起来“成功”但其实没有进 YARN。通过 YARN 页面或 `yarn application -list` 确认任务状态。

## 六、小结

这次练习最大的收获不是记住模板，而是学会了按层排查：先看环境，再看输入，再看类型，最后看日志。MapReduce 的代码量不大，真正需要练的是对数据流和运行时行为的理解。

下一步我准备把 WordCount 改造成按日期分区统计，并尝试用 Hive SQL 复现同样的结果。
