---
title: "JavaWeb 登录练习"
date: 2026-08-03
tags:
  - JavaWeb后端
description: "用原生 Servlet 梳理表单提交、Session 保存、登录校验过滤器与退出登录流程。"
cover: "/covers/javaweb-servlet-session.jpg"
---

在框架越来越方便的今天，回头用原生 Servlet 写一遍登录，能更清楚地看到 HTTP 无状态、Session 与 Cookie 之间是怎么衔接的。

## 一、项目结构

```text
javaweb-login/
├─ src/main/java/com/pumpkin/web/
│  ├─ LoginServlet.java
│  ├─ LogoutServlet.java
│  └─ AuthFilter.java
├─ src/main/webapp/
│  ├─ login.html
│  └─ dashboard.jsp
└─ pom.xml
```

依赖只需要 Servlet API 与 JSP：

```xml
<dependencies>
    <dependency>
        <groupId>javax.servlet</groupId>
        <artifactId>javax.servlet-api</artifactId>
        <version>4.0.1</version>
        <scope>provided</scope>
    </dependency>
    <dependency>
        <groupId>javax.servlet.jsp</groupId>
        <artifactId>javax.servlet.jsp-api</artifactId>
        <version>2.3.3</version>
        <scope>provided</scope>
    </dependency>
</dependencies>
```

## 二、登录表单

先写一个简单的 HTML 表单，使用 `POST` 提交，避免密码出现在 URL 中。

```html
<!DOCTYPE html>
<html lang="zh-CN">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>登录练习</title>
  <style>
    body { font-family: system-ui, sans-serif; background: #0b1d31; color: #e9f4fc; }
    .card { width: 320px; margin: 100px auto; padding: 28px; border-radius: 16px; background: #102943; }
    input { width: 100%; box-sizing: border-box; margin: 8px 0 16px; padding: 10px; border-radius: 8px; border: 1px solid #2c4a64; background: #0a1b2d; color: #fff; }
    button { width: 100%; padding: 11px; border: 0; border-radius: 999px; background: #8fdcfa; color: #04101c; font-weight: 600; }
    .error { color: #8ff0ea; font-size: 12px; }
  </style>
</head>
<body>
  <form class="card" method="post" action="login">
    <h2>登录练习</h2>
    <label>用户名</label>
    <input name="username" autocomplete="username" required>
    <label>密码</label>
    <input name="password" type="password" autocomplete="current-password" required>
    <button type="submit">登录</button>
    <p class="error">${error}</p>
  </form>
</body>
</html>
```

> 真实项目必须使用 HTTPS、密码哈希（如 BCrypt）与 CSRF 防护。这里只用于理解流程，不能直接当生产登录使用。

## 三、LoginServlet

```java
package com.pumpkin.web;

import java.io.IOException;

import javax.servlet.ServletException;
import javax.servlet.annotation.WebServlet;
import javax.servlet.http.HttpServlet;
import javax.servlet.http.HttpServletRequest;
import javax.servlet.http.HttpServletResponse;
import javax.servlet.http.HttpSession;

@WebServlet("/login")
public class LoginServlet extends HttpServlet {

    private static final long serialVersionUID = 1L;

    @Override
    protected void doGet(HttpServletRequest request, HttpServletResponse response)
            throws ServletException, IOException {
        request.getRequestDispatcher("/login.jsp").forward(request, response);
    }

    @Override
    protected void doPost(HttpServletRequest request, HttpServletResponse response)
            throws ServletException, IOException {
        request.setCharacterEncoding("UTF-8");

        String username = request.getParameter("username");
        String password = request.getParameter("password");

        // 示例校验：生产环境必须查数据库并验证 BCrypt 哈希。
        if ("pumpkin".equals(username) && "practice-only".equals(password)) {
            HttpSession session = request.getSession(true);
            session.setAttribute("loginUser", username);
            session.setMaxInactiveInterval(30 * 60);
            response.sendRedirect(request.getContextPath() + "/dashboard.jsp");
            return;
        }

        request.setAttribute("error", "用户名或密码不正确");
        request.getRequestDispatcher("/login.jsp").forward(request, response);
    }
}
```

## 四、受保护页面

`dashboard.jsp` 不能只靠前端跳转来保护，必须在服务端检查 Session。

```jsp
<%@ page contentType="text/html;charset=UTF-8" language="java" %>
<%
    Object loginUser = session.getAttribute("loginUser");
    if (loginUser == null) {
        response.sendRedirect(request.getContextPath() + "/login");
        return;
    }
%>
<!DOCTYPE html>
<html lang="zh-CN">
<head>
  <meta charset="UTF-8">
  <title>控制台</title>
</head>
<body>
  <h1>欢迎，<%= loginUser %></h1>
  <p>这是只有登录后才能看到的页面。</p>
  <a href="${pageContext.request.contextPath}/logout">退出登录</a>
</body>
</html>
```

## 五、用过滤器统一校验

如果每个页面都写一遍 Session 判断，重复且容易遗漏。可以用 `Filter` 统一拦截：

```java
package com.pumpkin.web;

import java.io.IOException;

import javax.servlet.Filter;
import javax.servlet.FilterChain;
import javax.servlet.FilterConfig;
import javax.servlet.ServletException;
import javax.servlet.ServletRequest;
import javax.servlet.ServletResponse;
import javax.servlet.annotation.WebFilter;
import javax.servlet.http.HttpServletRequest;
import javax.servlet.http.HttpServletResponse;
import javax.servlet.http.HttpSession;

@WebFilter(urlPatterns = {"/dashboard.jsp", "/admin/*"})
public class AuthFilter implements Filter {

    @Override
    public void init(FilterConfig filterConfig) {
        // 初始化逻辑
    }

    @Override
    public void doFilter(ServletRequest request, ServletResponse response, FilterChain chain)
            throws IOException, ServletException {
        HttpServletRequest req = (HttpServletRequest) request;
        HttpServletResponse resp = (HttpServletResponse) response;
        HttpSession session = req.getSession(false);

        if (session == null || session.getAttribute("loginUser") == null) {
            resp.sendRedirect(req.getContextPath() + "/login");
            return;
        }

        chain.doFilter(request, response);
    }

    @Override
    public void destroy() {
        // 资源释放
    }
}
```

注意 `getSession(false)`：没有会话时返回 `null`，不会顺手创建新 Session。

## 六、退出登录

```java
package com.pumpkin.web;

import java.io.IOException;

import javax.servlet.annotation.WebServlet;
import javax.servlet.http.HttpServlet;
import javax.servlet.http.HttpServletRequest;
import javax.servlet.http.HttpServletResponse;
import javax.servlet.http.HttpSession;

@WebServlet("/logout")
public class LogoutServlet extends HttpServlet {

    private static final long serialVersionUID = 1L;

    @Override
    protected void doGet(HttpServletRequest request, HttpServletResponse response)
            throws IOException {
        HttpSession session = request.getSession(false);
        if (session != null) {
            session.invalidate();
        }
        response.sendRedirect(request.getContextPath() + "/login");
    }
}
```

## 七、Session 与 Cookie 的关系

1. 服务端创建 Session，并把 `JSESSIONID` 写入 Cookie。
2. 浏览器后续请求自动携带该 Cookie。
3. 服务端根据 `JSESSIONID` 找回对应 Session。
4. 调用 `session.invalidate()` 后，原 Session 失效。

这也是为什么“只删除前端 Token”并不等于真正退出登录。服务端会话必须被销毁。

## 八、常见问题

### 中文乱码

在读取参数前设置 `request.setCharacterEncoding("UTF-8")`，JSP 页面设置 `pageEncoding` 与响应类型。不同容器对默认编码的处理可能不同，要显式声明。

### 登录成功后刷新重复提交

使用 PRG（Post/Redirect/Get）模式：POST 处理完成后重定向到 GET 页面，而不是直接 forward 一个 HTML。

### Session 过期后仍能访问页面

过期后 `getSession(false)` 会返回 `null`，过滤器会跳转登录页。前端应处理重定向，而不是继续请求接口。

## 九、小结

这次练习把登录拆成了四件事：表单提交、身份校验、Session 保存、服务端拦截。理解这条链路之后，再使用 Spring Security 或 NextAuth 时，会更容易明白框架在背后替我们做了什么。
