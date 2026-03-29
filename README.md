# Redmi Ledger

一个适合 **Redmi Turbo 3 / 安卓手机** 使用的轻量电子记账本原型。

## 设计目标

- **手机优先**：单手操作，按钮大，输入少
- **够快**：打开就能记一笔
- **离线可用**：数据存在浏览器本地 LocalStorage
- **导出方便**：支持 CSV 导出
- **轻部署**：适合 GitHub Pages / Vercel / Netlify

## 主要功能

- 收入 / 支出快速切换
- 常用分类一键选择
- 月度收入、支出、结余统计
- 月度预算跟踪
- 明细搜索
- CSV 导出

## 为什么适合 Redmi Turbo 3

Redmi Turbo 3 性能足够，屏幕尺寸适合这种单页移动 Web App：

- 不需要安装原生 APK 就能用
- 浏览器可直接添加到主屏幕
- 日常记账响应会很快
- 低维护成本，后续可再打包成 APK

## 技术栈

- React
- TypeScript
- Vite

## 本地开发

```bash
npm install
npm run dev
```

## 打包

```bash
npm run build
```

## 后续可扩展方向

- PWA 离线缓存
- 图表统计
- 数据备份到 GitHub Gist / Supabase
- 分类自定义
- 多账本
- 深色模式
- 导入微信/支付宝账单 CSV

## 说明

这是一个我先做出来的 **可运行原型**，重点是：

1. 先把记账流程做顺手
2. 先适配安卓手机场景
3. 后面再逐步加高级功能
