# 需求文档

## 介绍

剑网3副本管家是一个基于UniApp框架的微信小程序，为剑网3玩家提供移动端副本管理服务。该应用包含"记账"与"避雷"两大核心功能，帮助玩家在打本前测运势、查询团长评价、记录副本收益，并支持分享欧气海报等社交功能。

## 术语表

- **System**: 剑网3副本管家小程序系统
- **User**: 使用小程序的剑网3玩家
- **Dungeon_Record**: 副本记录，包含副本名称、收益、时间等信息
- **Leader_Evaluation**: 团长评价，包含团长ID、评价内容、贴纸等
- **Fortune_Sign**: 每日一签功能，通过摇一摇获取运势
- **Revenue_Statistics**: 收益统计，按不同维度统计副本收入
- **Poster_Generator**: 海报生成器，用于生成分享海报
- **Calendar_View**: 打本日历视图，月视图展示打本情况
- **Sticker_Wall**: 贴纸墙系统，用于团长评价的可视化展示

## 需求

### 需求 1: 每日一签功能

**用户故事:** 作为剑网3玩家，我希望通过摇一摇抽签测试今日运势，以便在打本前了解自己的运气状况。

#### 验收标准

1. WHEN 用户进入首页 THEN THE System SHALL 显示每日一签入口和当前签运状态
2. WHEN 用户触发摇一摇动作 THEN THE System SHALL 使用加速度传感器检测摇动并触发抽签动画
3. WHEN 抽签完成 THEN THE System SHALL 显示签文内容、运势等级和对应的视觉效果
4. WHEN 用户已完成当日抽签 THEN THE System SHALL 显示已抽签状态并禁止重复抽签
5. WHEN 抽签结果显示 THEN THE System SHALL 提供分享海报生成功能

### 需求 2: 副本记录管理

**用户故事:** 作为剑网3玩家，我希望记录每次副本的收益情况，以便追踪和分析我的打本收入。

#### 验收标准

1. WHEN 用户访问记账模块 THEN THE System SHALL 显示副本记录清单的表格视图
2. WHEN 用户添加新记录 THEN THE System SHALL 提供副本选择、收益输入、时间设置等表单字段
3. WHEN 用户提交副本记录 THEN THE System SHALL 验证数据完整性并保存到本地存储
4. WHEN 用户查看记录列表 THEN THE System SHALL 支持按时间、副本类型、收益等条件排序和筛选
5. WHEN 用户编辑或删除记录 THEN THE System SHALL 提供相应操作并更新统计数据

### 需求 3: 收益统计分析

**用户故事:** 作为剑网3玩家，我希望查看详细的收益统计分析，以便了解不同副本和时间段的收入情况。

#### 验收标准

1. WHEN 用户访问统计页面 THEN THE System SHALL 显示本周和全部时间的净收益总览
2. WHEN 用户选择统计维度 THEN THE System SHALL 支持按日、月、角色、团牌等维度进行数据分析
3. WHEN 统计数据计算完成 THEN THE System SHALL 使用图表组件展示收益趋势和分布
4. WHEN 用户查看详细统计 THEN THE System SHALL 提供数据钻取功能查看具体记录
5. WHEN 统计数据更新 THEN THE System SHALL 实时反映最新的副本记录变化

### 需求 4: 团长评价系统

**用户故事:** 作为剑网3玩家，我希望查询和评价团长，以便在找团时避免不良团长并分享优质团长信息。

#### 验收标准

1. WHEN 用户访问团评模块 THEN THE System SHALL 显示团长列表并支持无限滚动加载
2. WHEN 用户搜索团长 THEN THE System SHALL 提供防抖搜索功能并按团长ID进行匹配
3. WHEN 用户查看团长详情 THEN THE System SHALL 显示该团长的所有评价和贴纸墙
4. WHEN 用户添加评价 THEN THE System SHALL 提供贴纸选择、文字评价等交互方式
5. WHEN 评价提交成功 THEN THE System SHALL 更新团长的评价统计和贴纸墙显示

### 需求 5: 打本日历功能

**用户故事:** 作为剑网3玩家，我希望通过日历视图查看我的打本历史，以便了解自己的游戏活跃度和打本频率。

#### 验收标准

1. WHEN 用户访问日历页面 THEN THE System SHALL 显示月视图格式的打本日历
2. WHEN 日历渲染完成 THEN THE System SHALL 在对应日期标记打本记录的存在
3. WHEN 用户点击日期 THEN THE System SHALL 显示该日的详细副本记录列表
4. WHEN 用户切换月份 THEN THE System SHALL 加载对应月份的打本数据并更新日历显示
5. WHEN 日历数据加载 THEN THE System SHALL 使用不同颜色或标记区分不同类型的副本

### 需求 6: 海报生成与分享

**用户故事:** 作为剑网3玩家，我希望生成个性化的欧气海报并分享到社交平台，以便展示我的游戏成就和运势。

#### 验收标准

1. WHEN 用户触发海报生成 THEN THE System SHALL 收集用户的签运、收益等数据作为海报内容
2. WHEN 海报内容准备完成 THEN THE System SHALL 使用Canvas API生成包含用户信息的个性化海报
3. WHEN 海报生成完成 THEN THE System SHALL 提供预览功能并支持保存到相册
4. WHEN 用户选择分享 THEN THE System SHALL 调用微信分享API将海报分享到朋友圈或好友
5. WHEN 海报包含图片资源 THEN THE System SHALL 确保所有图片资源通过CDN加载以优化性能

### 需求 7: 用户身份管理

**用户故事:** 作为剑网3玩家，我希望通过微信授权登录并管理个人信息，以便享受个性化的服务体验。

#### 验收标准

1. WHEN 用户首次使用小程序 THEN THE System SHALL 自动进行微信隐式登录获取基础信息
2. WHEN 需要用户授权 THEN THE System SHALL 在必要时请求用户头像、昵称等权限
3. WHEN 用户信息获取成功 THEN THE System SHALL 将用户信息存储到本地并用于个性化展示
4. WHEN 用户访问个人中心 THEN THE System SHALL 显示用户基本信息和应用使用统计
5. WHEN 用户修改个人信息 THEN THE System SHALL 提供编辑功能并同步更新到本地存储

### 需求 8: 性能优化与资源管理

**用户故事:** 作为系统架构师，我希望确保小程序在2MB主包限制下正常运行，以便为用户提供流畅的使用体验。

#### 验收标准

1. WHEN 小程序构建时 THEN THE System SHALL 确保主包大小不超过2MB限制
2. WHEN 功能模块较大时 THEN THE System SHALL 使用分包策略将非核心功能分离到子包
3. WHEN 加载图片资源时 THEN THE System SHALL 通过CDN服务加载所有图片以减少包体积
4. WHEN 渲染长列表时 THEN THE System SHALL 使用虚拟列表技术优化性能和内存使用
5. WHEN 用户交互时 THEN THE System SHALL 提供触感反馈增强用户体验

### 需求 9: 数据持久化与同步

**用户故事:** 作为剑网3玩家，我希望我的副本记录和设置能够持久保存，以便在不同使用会话中保持数据一致性。

#### 验收标准

1. WHEN 用户添加副本记录 THEN THE System SHALL 将数据保存到微信小程序本地存储
2. WHEN 应用启动时 THEN THE System SHALL 从本地存储加载用户的历史数据
3. WHEN 数据发生变更时 THEN THE System SHALL 立即更新本地存储确保数据一致性
4. WHEN 存储空间不足时 THEN THE System SHALL 提供数据清理和导出功能
5. WHEN 用户切换设备时 THEN THE System SHALL 提供数据导入导出功能保证数据迁移

### 需求 10: 用户界面与交互体验

**用户故事:** 作为剑网3玩家，我希望应用界面美观易用且符合剑网3的游戏风格，以便获得沉浸式的使用体验。

#### 验收标准

1. WHEN 应用启动时 THEN THE System SHALL 使用自定义导航栏并应用黑金主题色彩系统
2. WHEN 用户在不同页面间切换时 THEN THE System SHALL 通过TabBar提供清晰的导航结构
3. WHEN 用户进行操作时 THEN THE System SHALL 提供适当的加载状态和反馈提示
4. WHEN 界面元素渲染时 THEN THE System SHALL 确保在不同屏幕尺寸下的适配性
5. WHEN 用户使用触控操作时 THEN THE System SHALL 提供符合微信小程序规范的交互体验