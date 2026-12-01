---
title: "TCP 三次握手与四次挥手"
date: 2026-09-12
tags:
  - 计算机网络实操
description: "通过抓包实验观察 TCP 建连、数据传输和连接断开的过程。"
cover: "/covers/tcp-handshake-lab.jpg"
---

课本上的 TCP 状态机图看了很多遍，但真正把包抓下来，看到 `SYN`、`SYN, ACK`、`ACK` 依次出现，理解会完全不同。这篇记录一次简单的本地抓包实验。

## 一、实验目标

1. 观察 TCP 三次握手的报文顺序与标志位。
2. 观察 HTTP 请求在 TCP 连接中的位置。
3. 观察四次挥手与 `TIME_WAIT` 状态。
4. 熟悉常用的网络排查命令。

## 二、准备环境

- Windows 10/11
- Wireshark
- 一个可访问的 HTTP 网站
- PowerShell

先确认网络配置和路由：

```powershell
# 查看本机地址、网关
ipconfig /all

# 测试连通性
ping example.com

# 查看域名解析
nslookup example.com

# 查看当前 TCP 连接
netstat -ano | findstr :80
```

Wireshark 选择正在使用的网卡，过滤条件先设置为：

```text
tcp.port == 80
```

如果目标站点已经强制 HTTPS，把过滤条件改为 `tcp.port == 443` 即可，但 TLS 加密后看不到 HTTP 明文。

## 三、三次握手

在 Wireshark 开始抓包后，用浏览器访问 `http://example.com`。通常会看到：

| 序号 | 方向 | 标志位 | 说明 |
| --- | --- | --- | --- |
| 1 | Client → Server | SYN | 客户端发起连接，带初始序列号 |
| 2 | Server → Client | SYN, ACK | 服务端确认并发送自己的序列号 |
| 3 | Client → Server | ACK | 客户端确认服务端的序列号 |

### 为什么不是两次

如果只有两次握手，服务端无法确认客户端是否收到了自己的 `SYN, ACK`，也无法可靠地同步双方的初始序列号。三次是双方都确认“我能发、你能收”的最小次数。

### 序列号的作用

TCP 把字节流编号。握手过程中双方交换初始序列号（ISN），后续的 `ACK` 号表示“下一个期望收到的字节编号”。在 Wireshark 中展开 `Sequence Number` 与 `Acknowledgment Number` 可以看到具体值。

## 四、数据传输

握手完成后，浏览器发送 HTTP 请求：

```text
GET / HTTP/1.1
Host: example.com
User-Agent: ...
Accept: text/html
Connection: keep-alive
```

服务端返回 `HTTP/1.1 200 OK` 与响应体。Wireshark 的 `Follow TCP Stream` 可以把整段会话拼起来查看。

```text
# Wireshark 显示过滤器：只看这次会话
tcp.stream eq 0
```

## 五、四次挥手

连接关闭时通常看到：

| 序号 | 方向 | 标志位 | 说明 |
| --- | --- | --- | --- |
| 1 | A → B | FIN, ACK | A 没有数据要发了 |
| 2 | B → A | ACK | B 确认收到 FIN |
| 3 | B → A | FIN, ACK | B 也准备关闭 |
| 4 | A → B | ACK | A 确认 B 的 FIN |

为什么需要四次？因为 TCP 是全双工的，两个方向要分别关闭。收到对方的 `FIN` 只代表对方不再发送数据，本端可能还有数据要发，所以 `ACK` 与自己的 `FIN` 通常分开。

主动关闭方最后会进入 `TIME_WAIT`，等待 2MSL 后彻底释放端口。这个状态不是“卡死”，而是为了处理最后一个 `ACK` 丢失的情况。

## 六、常用排查命令

```powershell
# 查看监听端口
netstat -ano | findstr LISTENING

# 根据 PID 找到进程
tasklist /FI "PID eq 12345"

# 查看 TCP 连接状态统计
netstat -ano | findstr TIME_WAIT

# 路由追踪
tracert example.com

# 测试端口是否可达（PowerShell）
Test-NetConnection example.com -Port 443
```

## 七、抓包时容易忽略的点

### 只抓到单向流量

可能是网卡选择错误，或者流量经过了 VPN / 虚拟网卡。确认抓包接口与实际出口一致。

### 看不到握手

如果开始抓包时连接已经建立，自然看不到最初的 `SYN`。先启动抓包，再发起请求。

### HTTPS 看不到内容

TLS 握手之后的 HTTP 内容是加密的。可以观察 TCP 与 TLS 握手，但看不到明文请求，这属于正常现象。

## 八、小结

这次实验让我把“状态”与“报文”对应了起来：

- `SYN` 不是连接建立，它只是发起请求；
- `ACK` 既确认数据，也携带自己的序列号；
- 关闭连接是双向独立的过程；
- `TIME_WAIT` 是可靠性设计，不是异常。

下一步想尝试用 `tcpdump` 在 Linux 上重做一次，并对比不同内核参数下的握手行为。
