# 🌍 手势控制3D地球仪

基于 MediaPipe 手势识别和 Three.js 3D 渲染的交互式地球仪应用。通过摄像头实时识别手部动作，控制3D地球仪的旋转和缩放。

## ✨ 功能特点

- **实时手势识别** - 使用 MediaPipe 识别手部21个关节点
- **彩色关节标注** - 不同手指用不同颜色区分（拇指红、食指青、中指蓝、无名指绿、小指紫）
- **手势旋转控制** - 移动手掌控制地球仪上下左右旋转
- **捏合缩放控制** - 拇指和食指张开/合拢控制地球仪放大/缩小
- **3D地球渲染** - 带有星空背景和大气层效果
- **响应式布局** - 支持桌面端和移动端

## 🛠 技术栈

- **Next.js 16** - React 全栈框架
- **TypeScript** - 类型安全
- **Tailwind CSS 4** - 样式框架
- **MediaPipe Tasks Vision** - 手部识别
- **Three.js** - 3D 渲染引擎
- **React Three Fiber** - React 的 Three.js 渲染器
- **@react-three/drei** - Three.js 辅助组件库

## 📁 项目结构

```
frontend-user/
├── src/
│   ├── app/
│   │   ├── page.tsx         # 主页面
│   │   ├── layout.tsx       # 布局组件
│   │   └── globals.css      # 全局样式
│   └── components/
│       ├── HandTracking.tsx # 手部追踪组件
│       └── Globe.tsx        # 3D地球仪组件
├── public/                  # 静态资源
├── Dockerfile              # Docker 配置
└── package.json
```

## 🚀 快速开始

### 安装依赖

```bash
npm install
```

### 启动开发服务器

```bash
npm run dev
```

访问 [http://localhost:3000](http://localhost:3000) 查看应用。

### 构建生产版本

```bash
npm run build
npm start
```

### Docker 部署

```bash
docker build -t hand-globe .
docker run -p 3000:3000 hand-globe
```

## 📖 使用说明

1. 允许浏览器访问摄像头权限
2. 将手放在摄像头前，系统会自动识别并标注手部关节
3. 移动手掌控制地球仪旋转方向
4. 张开/合拢拇指和食指控制地球仪缩放

## 📝 License

MIT
