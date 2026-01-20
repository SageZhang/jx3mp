/**
 * 生成TabBar占位符图标
 * 这是一个临时解决方案，用于开发阶段
 * 生产环境应该使用专业设计的图标
 */

const fs = require('fs');
const path = require('path');

// 创建目录
const iconDir = path.join(__dirname, '../src/static/tabbar');
if (!fs.existsSync(iconDir)) {
  fs.mkdirSync(iconDir, { recursive: true });
}

// 颜色定义
const colors = {
  inactive: '#A7A7A7',
  active: '#D4AF37'
};

// SVG图标模板
const icons = {
  home: (color) => `
    <svg width="81" height="81" viewBox="0 0 81 81" xmlns="http://www.w3.org/2000/svg">
      <path d="M40.5 15L15 35V65H30V50H51V65H66V35L40.5 15Z" fill="${color}" stroke="${color}" stroke-width="2"/>
    </svg>
  `,
  team: (color) => `
    <svg width="81" height="81" viewBox="0 0 81 81" xmlns="http://www.w3.org/2000/svg">
      <circle cx="40.5" cy="25" r="8" fill="${color}"/>
      <path d="M40.5 38C32 38 25 42 25 47V55H56V47C56 42 49 38 40.5 38Z" fill="${color}"/>
      <circle cx="25" cy="30" r="6" fill="${color}" opacity="0.7"/>
      <circle cx="56" cy="30" r="6" fill="${color}" opacity="0.7"/>
      <path d="M15 50C15 47 19 44 25 44V52H15V50Z" fill="${color}" opacity="0.7"/>
      <path d="M66 50C66 47 62 44 56 44V52H66V50Z" fill="${color}" opacity="0.7"/>
    </svg>
  `,
  profile: (color) => `
    <svg width="81" height="81" viewBox="0 0 81 81" xmlns="http://www.w3.org/2000/svg">
      <circle cx="40.5" cy="28" r="12" fill="${color}"/>
      <path d="M40.5 45C28 45 18 52 18 60V68H63V60C63 52 53 45 40.5 45Z" fill="${color}"/>
    </svg>
  `
};

// 生成PNG占位符说明文件
function generatePlaceholderFile(name, state) {
  const color = state === 'active' ? colors.active : colors.inactive;
  const iconType = name.replace('-active', '');
  const svg = icons[iconType](color);
  
  const filename = `${name}.png`;
  const filepath = path.join(iconDir, filename);
  
  // 创建一个说明文件（因为无法直接生成PNG）
  const readmePath = path.join(iconDir, `${filename}.txt`);
  const content = `
占位符图标: ${filename}
颜色: ${color}
状态: ${state}

SVG内容:
${svg}

请使用以下方法之一替换此占位符：
1. 使用在线SVG转PNG工具转换上面的SVG
2. 从图标库下载合适的图标
3. 使用设计工具创建专业图标

推荐工具：
- https://www.iconfont.cn/ (阿里图标库)
- https://www.flaticon.com/ (Flaticon)
- https://iconify.design/ (Iconify)
`;
  
  fs.writeFileSync(readmePath, content.trim());
  console.log(`✓ 已创建占位符说明: ${filename}.txt`);
}

// 生成所有图标的占位符
console.log('开始生成TabBar图标占位符...\n');

generatePlaceholderFile('home', 'inactive');
generatePlaceholderFile('home-active', 'active');
generatePlaceholderFile('team', 'inactive');
generatePlaceholderFile('team-active', 'active');
generatePlaceholderFile('profile', 'inactive');
generatePlaceholderFile('profile-active', 'active');

console.log('\n✓ 所有占位符已生成！');
console.log('\n注意: 这些只是占位符说明文件');
console.log('请查看 src/static/tabbar/ 目录中的 .txt 文件');
console.log('并使用实际的PNG图标文件替换它们\n');
