<template>
  <div class="test-container">
    <div class="test-header">
      <h1>🎮 游戏测试页面</h1>
      <p>这是一个简化的游戏测试页面，用于快速测试游戏功能</p>
    </div>
    
    <!-- 游戏主界面 -->
    <div class="game-main">
      <h2>游戏内容</h2>
      <p>请访问 <a href="/">主游戏页面</a> 来体验完整的游戏功能。</p>
      <p>或者使用下面的测试链接：</p>
      
      <div class="test-links">
        <a href="/" class="test-link">🎯 主游戏页面</a>
        <a href="/?debug=true" class="test-link">🔧 调试模式</a>
      </div>
    </div>
    
    <!-- 测试信息 -->
    <div class="test-info">
      <h3>测试功能说明</h3>
      <ul>
        <li>✅ 完整的游戏战斗系统</li>
        <li>✅ 10个不同难度的关卡</li>
        <li>✅ 技能和装备系统</li>
        <li>✅ 属性升级和成长</li>
        <li>✅ 战斗策略选择</li>
      </ul>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive, computed, onMounted } from 'vue'

// 导入游戏逻辑（这里需要从App.vue中复制相关代码）
// 由于代码较长，这里只展示关键部分，实际使用时需要完整复制

// 关卡数据
const levels = [
  // ... 完整的关卡数据（从App.vue复制）
]

// 游戏状态
const currentLevelIndex = ref(0)
const currentLevelData = computed(() => levels[currentLevelIndex.value])
const enemies = ref([])
const isGameOver = ref(false)
const showVictoryModal = ref(false)

// 玩家数据
const gold = ref(500)
const heroLevel = ref(1)
const heroHp = ref(200)
const heroMaxHp = ref(200)
const exp = ref(0)
const expToNextLevel = ref(100)

// 攻击相关属性
const baseAttack = ref(20)
const attackBonus = ref(0)
const defense = ref(10)
const critRate = ref(0.1)

// 测试控制变量
const tempHeroHp = ref(200)
const tempBaseAttack = ref(20)
const tempDefense = ref(10)
const tempCritRate = ref(10)

// 计算属性
const totalAttack = computed(() => {
  return baseAttack.value + attackBonus.value + equipmentAttackBonus.value
})

const totalDefense = computed(() => {
  return defense.value + equipmentDefenseBonus.value
})

const totalCritRate = computed(() => {
  return Math.min(critRate.value + equipmentCritRateBonus.value, 0.95)
})

// 测试功能方法
const setGold = (amount) => {
  gold.value = amount
}

const setLevel = (level) => {
  currentLevelIndex.value = level - 1
  initLevel()
}

const setHeroHp = (hp) => {
  heroHp.value = Math.min(hp, heroMaxHp.value)
  tempHeroHp.value = heroHp.value
}

const setBaseAttack = (attack) => {
  baseAttack.value = attack
  tempBaseAttack.value = attack
}

const setDefense = (def) => {
  defense.value = def
  tempDefense.value = def
}

const setCritRate = (rate) => {
  critRate.value = Math.min(rate, 0.95)
  tempCritRate.value = critRate.value * 100
}

const killAllEnemies = () => {
  enemies.value.forEach(enemy => {
    enemy.hp = 0
  })
}

const weakenEnemies = () => {
  enemies.value.forEach(enemy => {
    enemy.hp = Math.floor(enemy.hp / 2)
  })
}

const resetEnemies = () => {
  initLevel()
}

const resetAllCooldowns = () => {
  // 重置技能冷却
  skills.value.forEach(skill => {
    skill.cooldownRemaining = 0
  })
}

const maxAllAttributes = () => {
  setHeroHp(10000)
  setBaseAttack(1000)
  setDefense(500)
  setCritRate(0.95)
  setGold(99999)
}

const healToFull = () => {
  setHeroHp(heroMaxHp.value)
}

// 初始化
onMounted(() => {
  initLevel()
})

// 这里需要从App.vue复制完整的游戏逻辑
// 包括：initLevel, attack, upgradeAttack, upgradeDefense, upgradeCritRate等函数
</script>

<style scoped>
.test-container {
  display: flex;
  flex-direction: column;
  gap: 20px;
  padding: 20px;
  max-width: 1400px;
  margin: 0 auto;
}

.test-control-panel {
  background: #f5f5f5;
  border-radius: 10px;
  padding: 20px;
  box-shadow: 0 2px 10px rgba(0,0,0,0.1);
}

.test-control-panel h2 {
  margin-bottom: 20px;
  color: #333;
  text-align: center;
}

.quick-settings, .attribute-control, .enemy-control, .skill-test, .status-display {
  margin-bottom: 25px;
  padding: 15px;
  background: white;
  border-radius: 8px;
  box-shadow: 0 1px 5px rgba(0,0,0,0.1);
}

.setting-buttons {
  display: flex;
  gap: 10px;
  flex-wrap: wrap;
}

.attribute-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 15px;
}

.attribute-item {
  display: flex;
  align-items: center;
  gap: 10px;
}

.attribute-item label {
  min-width: 60px;
  font-weight: bold;
}

.attribute-item input {
  width: 80px;
  padding: 5px;
  border: 1px solid #ddd;
  border-radius: 4px;
}

.enemy-buttons, .skill-buttons {
  display: flex;
  gap: 10px;
  flex-wrap: wrap;
}

.status-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 10px;
}

.status-item {
  display: flex;
  justify-content: space-between;
  padding: 5px 0;
  border-bottom: 1px solid #eee;
}

.game-container {
  background: white;
  border-radius: 10px;
  padding: 20px;
  box-shadow: 0 2px 10px rgba(0,0,0,0.1);
}

.game-wrapper {
  max-height: 600px;
  overflow-y: auto;
  border: 1px solid #ddd;
  border-radius: 8px;
  padding: 15px;
}

.btn {
  padding: 8px 16px;
  border: none;
  border-radius: 5px;
  cursor: pointer;
  font-size: 14px;
  transition: all 0.3s;
}

.btn-primary { background: #007bff; color: white; }
.btn-secondary { background: #6c757d; color: white; }
.btn-success { background: #28a745; color: white; }
.btn-danger { background: #dc3545; color: white; }
.btn-warning { background: #ffc107; color: black; }
.btn-info { background: #17a2b8; color: white; }

.btn-small {
  padding: 4px 8px;
  font-size: 12px;
}

.btn:hover {
  opacity: 0.8;
  transform: translateY(-1px);
}

/* 响应式设计 */
@media (max-width: 768px) {
  .test-container {
    padding: 10px;
  }
  
  .setting-buttons, .enemy-buttons, .skill-buttons {
    flex-direction: column;
  }
  
  .attribute-grid {
    grid-template-columns: 1fr;
  }
  
  .game-wrapper {
    max-height: 400px;
  }
}
</style>