const [major, minor] = process.versions.node.split('.').map(Number)
if (major < 20 || (major === 20 && minor < 19)) {
  console.error(`\n[错误] 需要 Node.js >= 20.19，当前: ${process.version}`)
  console.error('请执行: nvm use 22\n')
  process.exit(1)
}
