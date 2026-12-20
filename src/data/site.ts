export interface SocialItem {
  id: 'github' | 'x' | 'kuaishou' | 'email';
  label: { zh: string; en: string };
  handle: string;
  href: string;
  icon: 'github' | 'x-brand' | 'kuaishou' | 'mail';
  copyValue?: string;
}

export const SITE = {
  handle: 'KSLengYu',
  avatarUrl: '/avatar.png',
  ogImage: '/og-image.png',
  name: {
    zh: '楞宇',
    en: 'LengYu',
  },
  titleSuffix: {
    zh: '楞宇 · KSLengYu',
    en: 'LengYu · KSLengYu',
  },
  description: {
    zh: '业余爱好者 · age：16 · 专注 macOS 内核扩展、Apple 连续互通与底层跨平台工具开发。',
    en: 'Hobbyist · age: 16 · macOS kernel extensions, Apple Continuity fixes, and low-level tools.',
  },
  heroBio: {
    zh: '业余爱好者\nage：16',
    en: 'Hobbyist\nage: 16',
  },
  githubUrl: 'https://github.com/KSLengYu',
  rssUrl: '/rss.xml',
};

export const SOCIALS: SocialItem[] = [
  {
    id: 'github',
    label: { zh: 'GitHub', en: 'GitHub' },
    handle: '@KSLengYu',
    href: 'https://github.com/KSLengYu',
    icon: 'github',
  },
  {
    id: 'x',
    label: { zh: 'X (Twitter)', en: 'X (Twitter)' },
    handle: '@lengyuxh',
    href: 'https://x.com/lengyuxh?s=11',
    icon: 'x-brand',
  },
  {
    id: 'kuaishou',
    label: { zh: '快手', en: 'Kuaishou' },
    handle: '@楞宇',
    href: 'https://v.kuaishou.com/xm3o7T',
    icon: 'kuaishou',
  },
  {
    id: 'email',
    label: { zh: '邮箱', en: 'Email' },
    handle: 'luoxiaohei@muse.ai',
    href: 'mailto:luoxiaohei@muse.ai',
    icon: 'mail',
    copyValue: 'luoxiaohei@muse.ai',
  },
];

export interface DeviceItem {
  id: string;
  name: string;
  spec?: string;
  os: string;
  icon: 'laptop' | 'smartphone' | 'tablet';
  dualBoot?: boolean;
}

export const DEVICES: DeviceItem[] = [
  {
    id: 'legion5pro',
    name: 'Lenovo Legion 5 Pro (2025)',
    spec: 'Arrow Lake-HX · RTX 5070 · MT7925',
    os: 'macOS 26.7.3 / Windows',
    icon: 'laptop',
    dualBoot: true,
  },
  {
    id: 'mbp-m1p',
    name: 'MacBook Pro (M1 Pro)',
    os: 'macOS 26.6.2',
    icon: 'laptop',
  },
  {
    id: 'iphone-18pm',
    name: 'iPhone 18 Pro Max',
    os: 'iOS 27.0.1',
    icon: 'smartphone',
  },
  {
    id: 'ipad-m5',
    name: 'iPad Pro (M5)',
    os: 'iPadOS 27.0.1',
    icon: 'tablet',
  },
  {
    id: 'iphone-16plus',
    name: 'iPhone 16 Plus',
    os: 'iOS 26.1',
    icon: 'smartphone',
  },
];

export interface FocusItem {
  label: { zh: string; en: string };
  title: { zh: string; en: string };
  desc: { zh: string; en: string };
}

export const FOCUS_AREAS: FocusItem[] = [
  {
    label: { zh: '01 · 连续互通', en: '01 · Continuity' },
    title: { zh: '随航、手表解锁与隔空投送', en: 'Sidecar, Watch Unlock & AirDrop' },
    desc: {
      zh: '修补 bluetoothd BLE RPA 与有线/无线随航 60fps 链路，让非原生硬件稳定接入连续互通。',
      en: 'Patching bluetoothd BLE RPA and 60fps wired/wireless Sidecar pipelines for non-Apple hardware.',
    },
  },
  {
    label: { zh: '02 · 无线与内核', en: '02 · Kernel & Wireless' },
    title: { zh: 'macOS 驱动与硬件适配', en: 'macOS Kexts & Hardware Bring-Up' },
    desc: {
      zh: '为 MT7925 接入双向 AWDL (awdl0) 接口，并开发 Legion EC 控制与 Lilu 内核插件。',
      en: 'Adding bidirectional AWDL (awdl0) to MT7925 alongside Legion EC kexts and Lilu plugins.',
    },
  },
  {
    label: { zh: '03 · 跨平台工具', en: '03 · Cross-Platform' },
    title: { zh: '用户态 USB 直连与协同', en: 'User-Mode USB & Bridge Tools' },
    desc: {
      zh: '借助 WinUSB、CDC-NCM 与 Wintun 在用户态建立 Mac 与 Windows 点对点高速 IP 通道。',
      en: 'Building pure user-mode USB IP bridges between Mac and Windows over WinUSB, CDC-NCM, and Wintun.',
    },
  },
  {
    label: { zh: '04 · 工具生态', en: '04 · Ecosystem' },
    title: { zh: 'iOS 侧载与本地化改进', en: 'iOS Sideloading & Localization' },
    desc: {
      zh: '维护中文版 iloader、SideStore 与 LiveContainer 整合构建，简化配对导出与钥匙串授权。',
      en: 'Maintaining localized iloader, SideStore, and LiveContainer builds with streamlined pairing export.',
    },
  },
];
