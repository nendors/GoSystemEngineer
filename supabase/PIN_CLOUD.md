# 角色名 + PIN 云存档（0.4.2）

此方案仅面向低敏感度模拟游戏档案。玩家输入唯一角色名及自定义6位数字PIN；新建时当前角色名必须一致。同名不覆盖，登录其他设备后可打开原云档。邮箱登录保留，同角色旧邮箱档可以先登录并载入，再退出邮箱并创建PIN云档；这不会删除原邮箱档案。忘记PIN没有邮件恢复机制，建议导出备份，勿用常见数字或敏感信息。

后端独立 `gse_pin_private` schema：archives、sessions、attempts 开启RLS并禁止直接匿名/已认证访问；bcrypt cost11盐化哈希，非明文PIN；每角色失败5次/15分钟及全局限流，7天随机令牌仅存hash，读/写/退出需要token，写入CAS；游戏客户端只使用publishable key，sessionStorage仅保留有限期令牌，不储存PIN。具有旧修订的设备不会覆盖新存档，用户可查看冲突、备份后明确选择。多端自动保存及空闲时适度同步，避免把客户端本地数据无提示改成云端。

部署：用户明确批准后，在 Supabase SQL Editor 执行 [迁移](migrations/20261224_pin_save.sql)。生产迁移已成功，独立真 PostgreSQL WASM staging（PGlite+pgcrypto）运行迁移、`tests/pin-cloud-integration.sql` 及 anon权限测试通过；真实 Supabase publishable-key 两独立会话注册、错误PIN拒绝、读写CAS、会话退出、无效token拒绝已核验，虚构验收角色记录及会话已清理。JS客户端8项单元、双端浏览器模拟API、旧邮箱前端双端冲突回归通过。无生产账号或真实游戏存档进入测试。Pages发布确认以Actions与公开文件验证为准。

非敏感游戏使用6位PIN的安全性比邮箱密码低；如果库泄露，短PIN即使经过bcrypt仍存在穷举风险。服务端限速降低在线猜测风险但不代表无风险，公共全局限额可能在滥用时短时影响登录。后续可增加PIN修改、授权设备管理和长口令可选方式；绝不可将管理员、service_role、用户凭据写进静态站点或日志。
