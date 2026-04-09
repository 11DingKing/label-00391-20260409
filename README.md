# 手势控制3D地球仪

## How to Run

```bash
# 使用 Docker Compose 启动
docker-compose up --build -d

# 停止服务
docker-compose down
```

## Services

| 服务 | 端口 | 说明 |
|------|------|------|
| frontend-user | 8081 | 用户端 - 手势控制3D地球仪 |

## 测试账号

无需登录，直接访问即可使用。

## 题目内容

使用next.js和mediapipe框架，开发一个HTML5程序。功能是：调用系统摄像头，识别出人手，并且标注出手的关节点、连线。不同的手指用不同颜色。使用手势，控制一个三维的地球仪，地球仪随着手的移动上下左右滚动、随着手的张开、合拢，进行放大和缩小。

## 访问地址

- 用户端：http://localhost:8081

---

## 项目介绍

基于 MediaPipe 手部追踪和 Three.js 3D 渲染的手势控制地球仪应用。

### 技术栈

- Next.js 16
- MediaPipe Tasks Vision (手部追踪)
- Three.js + React Three Fiber (3D 渲染)
- TailwindCSS (样式)

### 功能特性

- 实时摄像头手部识别
- 21 个手部关节点标注与连线
- 不同手指使用不同颜色区分（拇指红、食指青、中指蓝、无名绿、小指紫）
- 手掌移动控制地球仪旋转
- 拇指食指捏合控制地球仪缩放
