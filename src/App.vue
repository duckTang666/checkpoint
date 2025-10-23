<template>
  <div class="page-container">
    <!-- 顶部状态栏 -->
    <div class="top-status">
      <span class="level">第 {{ currentLevelData.level }} 关: {{ currentLevelData.name }}</span>
      <span class="gold">金币: {{ gold }}</span>
      <span v-if="isGameOver" class="game-over-warning">💀 主角死亡！</span>
    </div>

    <!-- 战斗区域 -->
    <div class="battle-area">
      <!-- 主角 -->
      <div class="hero-section">
        <img 
          :src="heroImage" 
          class="hero-image" 
          :class="{ 'attack-animation': attackAnimation }"
        />
        <div class="health-bar-container">
          <div class="health-bar-bg"></div>
          <div class="health-bar-fill" :style="{ width: `${(heroHp / heroMaxHp) * 100}%` }"></div>
        </div>
        <span class="hp-text">{{ heroHp }}/{{ heroMaxHp }}</span>
      </div>

      <!-- 敌人列表 -->
      <div class="enemy-list">
        <div v-for="(enemy, index) in enemies" :key="index" class="enemy-item">
          <img 
            :src="enemy.image" 
            class="enemy-image" 
            :class="{ 'enemy-attack-animation': enemyAttackAnimation && enemy.hp > 0 }"
          />
          <div class="health-bar-container">
            <div class="health-bar-bg"></div>
            <div class="health-bar-fill" :style="{ width: `${(enemy.hp / enemy.maxHp) * 100}%` }"></div>
          </div>
          <span class="hp-text">{{ enemy.hp }}/{{ enemy.maxHp }}</span>
        </div>
      </div>
    </div>

    <!-- 伤害数字显示区域 -->
    <div class="damage-numbers-container">
      <div 
        v-for="dmg in damageNumbers" 
        :key="dmg.id"
        class="damage-number"
        :style="{
          left: dmg.x + 'px',
          top: dmg.y + 'px',
          opacity: dmg.opacity,
          color: dmg.isCrit ? '#ff0000' : '#ffffff'
        }"
      >
        {{ dmg.isCrit ? '💥' : '' }}{{ dmg.damage }}
      </div>
    </div>

    <!-- 角色状态展示区 -->
    <div class="status-display">
      <div class="character-info">
        <img :src="heroAvatar" class="avatar" />
        <div class="info-texts">
          <span>等级: {{ heroLevel }}</span>
          <span>HP: {{ heroHp }}/{{ heroMaxHp }}</span>
          <span>攻击力: {{ totalAttack }} <small v-if="equipmentAttackBonus > 0">(+{{ equipmentAttackBonus }})</small></span>
          <span>防御力: {{ totalDefense }} <small v-if="equipmentDefenseBonus > 0">(+{{ equipmentDefenseBonus }})</small></span>
          <span>暴击率: {{ (totalCritRate * 100).toFixed(1) }}% <small v-if="equipmentCritRateBonus > 0">(+{{ (equipmentCritRateBonus * 100).toFixed(1) }}%)</small></span>
        </div>
      </div>
      <div class="target-info" v-if="currentTarget">
        <img :src="currentTarget.image" class="avatar" />
        <div class="info-texts">
          <span>目标</span>
          <span>HP: {{ currentTarget.hp }}/{{ currentTarget.maxHp }}</span>
          <span>击杀奖励: 10金币</span>
          <span>经验值: 20</span>
        </div>
      </div>
    </div>

    <!-- 属性升级控制面板 -->
    <div class="upgrade-panel">
      <div class="upgrade-buttons">
        <button class="upgrade-btn" @click="upgradeAttack">
          <span class="icon">⚔️</span>
          <span>增强攻击力<br>({{ attackCost }}金币)</span>
        </button>
        <button class="upgrade-btn" @click="upgradeDefense">
          <span class="icon">🛡️</span>
          <span>提高防御力<br>({{ defenseCost }}金币)</span>
        </button>
        <button class="upgrade-btn" @click="upgradeCritRate">
          <span class="icon">⭐</span>
          <span>增加暴击率<br>({{ critRateCost }}金币)</span>
        </button>
      </div>
      <div class="exp-bar-container">
        <span>EXP: {{ exp }}/{{ expToNextLevel }}</span>
        <div class="exp-bar-bg"></div>
        <div class="exp-bar-fill" :style="{ width: `${(exp / expToNextLevel) * 100}%` }"></div>
      </div>
    </div>

    <!-- 击杀奖励提示 -->
    <div v-if="lastKillReward.show" class="reward-overlay">
      <div class="reward-content">
        <span class="reward-title">🎉 击杀成功！</span>
        <span>获得金币: +{{ lastKillReward.gold }}</span>
        <span>获得经验: +{{ lastKillReward.exp }}</span>
      </div>
    </div>

    <!-- 升级提示窗口 -->
    <div v-if="showUpgradeModal" class="modal-overlay">
      <div class="modal-content">
        <span class="modal-title">🎉 升级成功！</span>
        <span>恭喜您达到 {{ heroLevel }} 级</span>
        <span class="reward-info">获得金币: +{{ heroLevel * 50 }}</span>
        <span class="reward-info">基础属性提升: 攻击+2, 生命+20, 防御+1</span>
        <span class="attribute-points">+{{ levelUpPoints }} 属性点可用</span>
        
        <div class="attribute-buttons">
          <button class="attr-btn" @click="assignAttribute('attack')">
            <span class="icon">⚔️</span>
            <span>攻击力 +2</span>
          </button>
          <button class="attr-btn" @click="assignAttribute('defense')">
            <span class="icon">🛡️</span>
            <span>防御力 +1</span>
          </button>
          <button class="attr-btn" @click="assignAttribute('crit')">
            <span class="icon">⭐</span>
            <span>暴击率 +2%</span>
          </button>
          <button class="attr-btn" @click="assignAttribute('health')">
            <span class="icon">❤️</span>
            <span>生命值 +10</span>
          </button>
        </div>
        
        <button class="close-modal-btn" @click="closeModal">确定 (剩余点数: {{ levelUpPoints }})</button>
      </div>
    </div>

    <!-- 通关胜利窗口 -->
    <div v-if="showVictoryModal" class="modal-overlay">
      <div class="victory-content">
        <span class="victory-title">🎊 恭喜通关！</span>
        <span class="victory-text">您已成功通关所有10个关卡！</span>
        <span class="victory-reward">通关奖励：金币+10000，经验+50000</span>
        <span class="victory-congrats">您是一位真正的勇者！</span>
        <button class="victory-btn" @click="showVictoryModal = false">确定</button>
      </div>
    </div>

    <!-- 策略选择区域 -->
    <section class="strategy-section card">
      <h2>战斗策略 <span class="current-strategy-indicator">当前: {{ 
        currentStrategy === 'balanced' ? '⚖️ 平衡策略' : 
        currentStrategy === 'aggressive' ? '⚔️ 进攻策略' : 
        currentStrategy === 'defensive' ? '🛡️ 防御策略' : 
        '💥 暴击策略'
      }}</span></h2>
      <div class="strategy-buttons">
        <button class="strategy-btn" :class="{ active: currentStrategy === 'balanced' }" @click="setStrategy('balanced')">
          ⚖️ 平衡策略
          <small>攻防均衡</small>
        </button>
        <button class="strategy-btn" :class="{ active: currentStrategy === 'aggressive' }" @click="setStrategy('aggressive')">
          ⚔️ 进攻策略
          <small>攻击+20%，防御-10%</small>
        </button>
        <button class="strategy-btn" :class="{ active: currentStrategy === 'defensive' }" @click="setStrategy('defensive')">
          🛡️ 防御策略
          <small>防御+20%，攻击-10%</small>
        </button>
        <button class="strategy-btn" :class="{ active: currentStrategy === 'critical' }" @click="setStrategy('critical')">
          💥 暴击策略
          <small>暴击率+30%，攻击-15%</small>
        </button>
      </div>
      <div class="strategy-effects" v-if="currentStrategy !== 'balanced'">
        <h4>当前策略效果:</h4>
        <div class="effect-list">
          <span v-if="strategyMultipliers[currentStrategy].attack !== 1">
            {{ strategyMultipliers[currentStrategy].attack > 1 ? '攻击力+' : '攻击力-' }}{{ Math.abs(strategyMultipliers[currentStrategy].attack * 100 - 100).toFixed(0) }}%
          </span>
          <span v-if="strategyMultipliers[currentStrategy].defense !== 1">
            {{ strategyMultipliers[currentStrategy].defense > 1 ? '防御力+' : '防御力-' }}{{ Math.abs(strategyMultipliers[currentStrategy].defense * 100 - 100).toFixed(0) }}%
          </span>
          <span v-if="strategyMultipliers[currentStrategy].critRate !== 1">
            {{ strategyMultipliers[currentStrategy].critRate > 1 ? '暴击率+' : '暴击率-' }}{{ Math.abs(strategyMultipliers[currentStrategy].critRate * 100 - 100).toFixed(0) }}%
          </span>
        </div>
      </div>
    </section>

    <!-- 原有技能和装备区域 -->
    <section class="skills-section">
      <h2>技能系统</h2>
      <div class="skills-grid">
        <div v-for="skill in skills" :key="skill.name" class="skill-card card">
          <h3>{{ skill.name }}</h3>
          <div class="skill-info">
            <div>消耗: {{ skill.cost }}金币</div>
            <div>冷却: {{ skill.cooldown }}秒</div>
            <div v-if="skill.effect">{{ skill.effect }}</div>
          </div>
          <button 
            class="btn btn-secondary"
            @click="useSkill(skill.name)"
            :disabled="gold < skill.cost || skill.cooldownRemaining > 0">
            {{ skill.cooldownRemaining > 0 ? `冷却中 (${skill.cooldownRemaining}s)` : '使用技能' }}
          </button>
        </div>
      </div>
    </section>

    <!-- 装备区域 -->
    <section class="equipment-section card">
      <h2>装备管理</h2>
      <div class="equipment-grid">
        <div v-for="slot in equipmentSlots" :key="slot.type" class="equipment-slot">
          <h4>{{ slot.name }}</h4>
          <div class="equipment-item">
            {{ slot.equipped ? slot.equipped.name : '空' }}
          </div>
          <div v-if="slot.equipped" class="equipment-stats">
            <span v-if="slot.equipped.attack > 0">攻击+{{ slot.equipped.attack }}</span>
            <span v-if="slot.equipped.defense > 0">防御+{{ slot.equipped.defense }}</span>
            <span v-if="slot.equipped.critRate > 0">暴击+{{ (slot.equipped.critRate * 100).toFixed(1) }}%</span>
          </div>
          <div class="equipment-buttons">
            <button class="btn btn-secondary" @click="openEquipmentShop(slot.type)">
              {{ slot.equipped ? '更换' : '购买' }}
            </button>
            <button v-if="slot.equipped" class="btn btn-danger" @click="unequip(slot.type)">
              卸下
            </button>
          </div>
        </div>
      </div>
      <div class="total-equipment-stats">
        <h4>装备总加成</h4>
        <div class="stats-grid">
          <span>攻击力: +{{ equipmentAttackBonus }}</span>
          <span>防御力: +{{ equipmentDefenseBonus }}</span>
          <span>暴击率: +{{ (equipmentCritRateBonus * 100).toFixed(1) }}%</span>
        </div>
      </div>
    </section>

    <!-- 装备商店 -->
    <div v-if="showEquipmentShop" class="modal-overlay">
      <div class="modal-content equipment-shop">
        <h3>装备商店 - {{ equipmentSlots.find(s => s.type === selectedSlot)?.name }}</h3>
        <div class="equipment-list">
          <div v-for="equip in availableEquipment.filter(e => e.type === selectedSlot)" 
               :key="equip.id" class="equipment-item-shop">
            <div class="equip-info">
              <h4>{{ equip.name }}</h4>
              <div class="equip-stats">
                <span v-if="equip.attack > 0">攻击+{{ equip.attack }}</span>
                <span v-if="equip.defense > 0">防御+{{ equip.defense }}</span>
                <span v-if="equip.critRate > 0">暴击+{{ (equip.critRate * 100).toFixed(1) }}%</span>
              </div>
              <div class="equip-price">价格: {{ equip.price }} 金币</div>
            </div>
            <button class="btn btn-primary" 
                    @click="buyAndEquip(equip)"
                    :disabled="gold < equip.price">
              {{ gold >= equip.price ? '购买并装备' : '金币不足' }}
            </button>
          </div>
        </div>
        <button class="btn btn-secondary" @click="showEquipmentShop = false">关闭</button>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive, computed, onMounted } from 'vue'

// 关卡数据（1-10关）- 提升难度
const levels = [
  // 第1-5关：新手阶段（提升难度）
  {
    level: 1,
    name: "新手森林",
    enemies: [
      { id: 1, name: "小树精", hp: 100, maxHp: 100, attack: 10, image: './images/enemy_green.png' },
      { id: 2, name: "草妖", hp: 120, maxHp: 120, attack: 12, image: './images/enemy_blue.png' },
      { id: 3, name: "花仙子", hp: 150, maxHp: 150, attack: 15, image: './images/enemy_pink.png' }
    ],
    rewardMultiplier: 1.0
  },
  {
    level: 2,
    name: "黑暗洞穴",
    enemies: [
      { id: 4, name: "洞穴蝙蝠", hp: 200, maxHp: 200, attack: 20, image: './images/enemy_blue.png' },
      { id: 5, name: "岩石怪", hp: 250, maxHp: 250, attack: 25, image: './images/enemy_green.png' },
      { id: 6, name: "熔岩巨兽", hp: 300, maxHp: 300, attack: 30, image: './images/enemy_pink.png' }
    ],
    rewardMultiplier: 1.3
  },
  {
    level: 3,
    name: "龙之巢穴",
    enemies: [
      { id: 7, name: "幼龙", hp: 400, maxHp: 400, attack: 40, image: './images/enemy_green.png' },
      { id: 8, name: "火焰龙", hp: 500, maxHp: 500, attack: 50, image: './images/enemy_blue.png' },
      { id: 9, name: "冰霜巨龙", hp: 600, maxHp: 600, attack: 60, image: './images/enemy_pink.png' }
    ],
    rewardMultiplier: 1.6
  },
  {
    level: 4,
    name: "幽暗沼泽",
    enemies: [
      { id: 10, name: "沼泽鳄鱼", hp: 800, maxHp: 800, attack: 70, image: '/images/enemy_green.png' },
      { id: 11, name: "毒液蜘蛛", hp: 1000, maxHp: 1000, attack: 80, image: '/images/enemy_blue.png' },
      { id: 12, name: "沼泽巨蟒", hp: 1200, maxHp: 1200, attack: 90, image: '/images/enemy_pink.png' }
    ],
    rewardMultiplier: 1.9
  },
  {
    level: 5,
    name: "雪山之巅",
    enemies: [
      { id: 13, name: "雪狼", hp: 1500, maxHp: 1500, attack: 100, image: '/images/enemy_blue.png' },
      { id: 14, name: "冰熊", hp: 1800, maxHp: 1800, attack: 110, image: '/images/enemy_green.png' },
      { id: 15, name: "雪人王", hp: 2000, maxHp: 2000, attack: 120, image: '/images/enemy_pink.png' }
    ],
    rewardMultiplier: 2.2
  },
  // 第6-10关：进阶阶段（大幅提升难度）
  {
    level: 6,
    name: "沙漠遗迹",
    enemies: [
      { id: 16, name: "沙蝎", hp: 800, maxHp: 800, attack: 80, image: './images/enemy_green.png' },
      { id: 17, name: "石像鬼", hp: 1000, maxHp: 1000, attack: 90, image: './images/enemy_blue.png' },
      { id: 18, name: "沙漠巨兽", hp: 1200, maxHp: 1200, attack: 100, image: './images/enemy_pink.png' }
    ],
    rewardMultiplier: 2.6
  },
  {
    level: 7,
    name: "海底神殿",
    enemies: [
      { id: 19, name: "海妖", hp: 1500, maxHp: 1500, attack: 120, image: './images/enemy_blue.png' },
      { id: 20, name: "深海巨鱿", hp: 1800, maxHp: 1800, attack: 130, image: './images/enemy_green.png' },
      { id: 21, name: "海龙王", hp: 2000, maxHp: 2000, attack: 140, image: './images/enemy_pink.png' }
    ],
    rewardMultiplier: 3.0
  },
  {
    level: 8,
    name: "天空之城",
    enemies: [
      { id: 22, name: "风精灵", hp: 2500, maxHp: 2500, attack: 150, image: './images/enemy_green.png' },
      { id: 23, name: "雷鸟", hp: 3000, maxHp: 3000, attack: 160, image: './images/enemy_blue.png' },
      { id: 24, name: "天空巨龙", hp: 3500, maxHp: 3500, attack: 170, image: './images/enemy_pink.png' }
    ],
    rewardMultiplier: 3.4
  },
  {
    level: 9,
    name: "地狱边境",
    enemies: [
      { id: 25, name: "小恶魔", hp: 3000, maxHp: 3000, attack: 150, image: './images/enemy_blue.png' },
      { id: 26, name: "地狱犬", hp: 3500, maxHp: 3500, attack: 160, image: './images/enemy_green.png' },
      { id: 27, name: "恶魔领主", hp: 4000, maxHp: 4000, attack: 170, image: './images/enemy_pink.png' }
    ],
    rewardMultiplier: 3.8
  },
  {
    level: 10,
    name: "魔王城堡",
    enemies: [
      { id: 28, name: "魔将", hp: 3000, maxHp: 3000, attack: 160, image: './images/enemy_green.png' },
      { id: 29, name: "暗黑骑士", hp: 3500, maxHp: 3500, attack: 170, image: './images/enemy_blue.png' },
      { id: 30, name: "魔王", hp: 4000, maxHp: 4000, attack: 180, image: './images/enemy_pink.png' }
    ],
    rewardMultiplier: 4.5
  }
]

// 游戏状态
const currentLevelIndex = ref(0)
const currentLevelData = computed(() => levels[currentLevelIndex.value])
const enemies = ref([])
const isGameOver = ref(false)
const showVictoryModal = ref(false)

// 动画状态
const attackAnimation = ref(false)
const damageNumbers = ref([])
const enemyAttackAnimation = ref(false)
const attackDirection = ref('right') // 攻击方向

// 玩家数据
const gold = ref(500)  // 从100提升到500
const heroLevel = ref(1)
const heroHp = ref(200)  // 从100提升到200
const heroMaxHp = ref(200) // 从100提升到200
const exp = ref(0)
const expToNextLevel = ref(100)
const levelUpPoints = ref(5)  // 从3提升到5

// 攻击相关属性
const baseAttack = ref(20)  // 从10提升到20
const attackBonus = ref(0)
const defense = ref(10)     // 从5提升到10
const critRate = ref(0.1)   // 从0.05提升到0.1 (10%)

// 升级成本
const attackCost = ref(20)
const defenseCost = ref(15)
const critRateCost = ref(30)

// 图片资源（使用本地图片）
const heroImage = './images/hero.png'
const heroAvatar = './images/hero.png'

const currentTarget = computed(() => {
  return enemies.value.find(enemy => enemy.hp > 0) || null
})

// 初始化关卡
const initLevel = () => {
  enemies.value = JSON.parse(JSON.stringify(currentLevelData.value.enemies))
  isGameOver.value = false
  console.log(`进入关卡 ${currentLevelData.value.level}: ${currentLevelData.value.name}`)
}

const showUpgradeModal = ref(false)

// 原有技能系统
const skills = ref([
  { name: '强力一击', cost: 30, cooldown: 5, cooldownRemaining: 0, effect: '造成150%伤害' },
  { name: '防御强化', cost: 25, cooldown: 8, cooldownRemaining: 0, effect: '防御力提升50%，持续3回合' },
  { name: '治疗术', cost: 40, cooldown: 10, cooldownRemaining: 0, effect: '恢复30%最大生命值' },
  { name: '暴击提升', cost: 35, cooldown: 6, cooldownRemaining: 0, effect: '暴击率提升100%，持续2回合' }
])

// 战斗策略系统
const currentStrategy = ref('balanced')
const strategyMultipliers = {
  balanced: { attack: 1.0, defense: 1.0, critRate: 1.0 },
  aggressive: { attack: 1.2, defense: 0.9, critRate: 1.0 },
  defensive: { attack: 0.9, defense: 1.2, critRate: 1.0 },
  critical: { attack: 0.85, defense: 1.0, critRate: 1.3 }
}

// 设置战斗策略
const setStrategy = (strategy) => {
  currentStrategy.value = strategy
  console.log(`切换战斗策略为: ${strategy}`)
  
  // 显示策略切换提示
  const strategyNames = {
    balanced: '平衡策略',
    aggressive: '进攻策略', 
    defensive: '防御策略',
    critical: '暴击策略'
  }
  
  const multiplier = strategyMultipliers[strategy]
  console.log(`攻击力加成: ${(multiplier.attack * 100 - 100).toFixed(0)}%`)
  console.log(`防御力加成: ${(multiplier.defense * 100 - 100).toFixed(0)}%`)
  console.log(`暴击率加成: ${(multiplier.critRate * 100 - 100).toFixed(0)}%`)
}

// 特殊能力系统
const specialAbilities = ref([
  { 
    name: '时间暂停', 
    description: '暂停敌人行动2回合', 
    cost: 100, 
    cooldown: 15, 
    cooldownRemaining: 0 
  },
  { 
    name: '吸血攻击', 
    description: '攻击时恢复造成伤害的30%生命值', 
    cost: 80, 
    cooldown: 10, 
    cooldownRemaining: 0 
  },
  { 
    name: '护盾术', 
    description: '获得一个吸收500点伤害的护盾', 
    cost: 120, 
    cooldown: 12, 
    cooldownRemaining: 0 
  },
  { 
    name: '狂暴模式', 
    description: '攻击力翻倍，但防御力减半，持续3回合', 
    cost: 150, 
    cooldown: 20, 
    cooldownRemaining: 0 
  }
])

// 状态效果系统
const statusEffects = ref([])
const heroShield = ref(0) // 护盾值

// 装备系统
const equipmentSlots = ref([
  { type: 'weapon', name: '武器', equipped: null },
  { type: 'armor', name: '护甲', equipped: null },
  { type: 'accessory', name: '饰品', equipped: null }
])

// 可用的装备列表（增强版）
const availableEquipment = ref([
  // 武器
  { id: 1, type: 'weapon', name: '木剑', attack: 5, defense: 0, critRate: 0, price: 50, specialEffect: '' },
  { id: 2, type: 'weapon', name: '铁剑', attack: 10, defense: 0, critRate: 0.02, price: 100, specialEffect: '' },
  { id: 3, type: 'weapon', name: '钢剑', attack: 15, defense: 0, critRate: 0.05, price: 200, specialEffect: '' },
  { id: 4, type: 'weapon', name: '魔法剑', attack: 20, defense: 5, critRate: 0.08, price: 400, specialEffect: '攻击附带魔法伤害' },
  { id: 5, type: 'weapon', name: '圣剑', attack: 30, defense: 10, critRate: 0.1, price: 800, specialEffect: '对恶魔系敌人伤害+50%' },
  { id: 16, type: 'weapon', name: '吸血剑', attack: 25, defense: 0, critRate: 0.06, price: 600, specialEffect: '攻击时恢复10%伤害的生命值' },
  { id: 17, type: 'weapon', name: '冰霜剑', attack: 22, defense: 3, critRate: 0.07, price: 500, specialEffect: '有几率冻结敌人1回合' },
  
  // 护甲
  { id: 6, type: 'armor', name: '布甲', attack: 0, defense: 5, critRate: 0, price: 40, specialEffect: '' },
  { id: 7, type: 'armor', name: '皮甲', attack: 0, defense: 10, critRate: 0, price: 80, specialEffect: '' },
  { id: 8, type: 'armor', name: '锁子甲', attack: 0, defense: 15, critRate: 0, price: 160, specialEffect: '' },
  { id: 9, type: 'armor', name: '板甲', attack: 0, defense: 20, critRate: 0, price: 320, specialEffect: '受到物理伤害减少10%' },
  { id: 10, type: 'armor', name: '龙鳞甲', attack: 0, defense: 30, critRate: 0, price: 640, specialEffect: '免疫火焰伤害' },
  { id: 18, type: 'armor', name: '魔法袍', attack: 5, defense: 12, critRate: 0.03, price: 300, specialEffect: '魔法抗性+20%' },
  { id: 19, type: 'armor', name: '疾风甲', attack: 0, defense: 18, critRate: 0.04, price: 280, specialEffect: '闪避率+10%' },
  
  // 饰品
  { id: 11, type: 'accessory', name: '铜戒指', attack: 2, defense: 2, critRate: 0.01, price: 30, specialEffect: '' },
  { id: 12, type: 'accessory', name: '银戒指', attack: 4, defense: 4, critRate: 0.02, price: 60, specialEffect: '' },
  { id: 13, type: 'accessory', name: '金戒指', attack: 6, defense: 6, critRate: 0.04, price: 120, specialEffect: '金币获取+10%' },
  { id: 14, type: 'accessory', name: '水晶项链', attack: 8, defense: 8, critRate: 0.06, price: 240, specialEffect: '经验获取+15%' },
  { id: 15, type: 'accessory', name: '王者之戒', attack: 15, defense: 15, critRate: 0.1, price: 480, specialEffect: '全属性+5%' },
  { id: 20, type: 'accessory', name: '幸运护符', attack: 3, defense: 3, critRate: 0.08, price: 200, specialEffect: '暴击伤害+25%' },
  { id: 21, type: 'accessory', name: '生命宝石', attack: 0, defense: 0, critRate: 0, price: 150, specialEffect: '生命值上限+100' }
])



// 装备效果计算
const equipmentAttackBonus = computed(() => {
  return equipmentSlots.value.reduce((total, slot) => {
    return total + (slot.equipped ? slot.equipped.attack : 0)
  }, 0)
})

const equipmentDefenseBonus = computed(() => {
  return equipmentSlots.value.reduce((total, slot) => {
    return total + (slot.equipped ? slot.equipped.defense : 0)
  }, 0)
})

const equipmentCritRateBonus = computed(() => {
  return equipmentSlots.value.reduce((total, slot) => {
    return total + (slot.equipped ? slot.equipped.critRate : 0)
  }, 0)
})

// 更新总属性计算（应用策略加成）
const totalAttack = computed(() => {
  const baseValue = baseAttack.value + attackBonus.value + equipmentAttackBonus.value
  return Math.floor(baseValue * strategyMultipliers[currentStrategy.value].attack)
})

const totalDefense = computed(() => {
  const baseValue = defense.value + equipmentDefenseBonus.value
  return Math.floor(baseValue * strategyMultipliers[currentStrategy.value].defense)
})

const totalCritRate = computed(() => {
  const baseValue = critRate.value + equipmentCritRateBonus.value
  return Math.min(baseValue * strategyMultipliers[currentStrategy.value].critRate, 0.95)
})

// 自动战斗状态
const autoBattle = ref(false)

// 装备商店状态
const showEquipmentShop = ref(false)
const selectedSlot = ref(null)

// 装备操作方法
const openEquipmentShop = (slotType) => {
  selectedSlot.value = slotType
  showEquipmentShop.value = true
}

const buyAndEquip = (equipment) => {
  if (gold.value >= equipment.price) {
    gold.value -= equipment.price
    
    // 卸下当前装备（如果有）
    const currentSlot = equipmentSlots.value.find(slot => slot.type === equipment.type)
    if (currentSlot.equipped) {
      // 可以添加出售功能，这里简单卸下
      console.log(`卸下装备: ${currentSlot.equipped.name}`)
    }
    
    // 装备新装备
    currentSlot.equipped = equipment
    console.log(`装备 ${equipment.name}，花费 ${equipment.price} 金币`)
    
    // 关闭商店
    showEquipmentShop.value = false
    selectedSlot.value = null
  } else {
    console.log('金币不足！')
  }
}

const unequip = (slotType) => {
  const slot = equipmentSlots.value.find(s => s.type === slotType)
  if (slot.equipped) {
    console.log(`卸下装备: ${slot.equipped.name}`)
    slot.equipped = null
  }
}

// 新方法
const upgradeAttack = () => {
  if (gold.value >= attackCost.value) {
    gold.value -= attackCost.value
    attackBonus.value += 2
    attackCost.value = Math.floor(attackCost.value * 1.2)
  }
}

const upgradeDefense = () => {
  if (gold.value >= defenseCost.value) {
    gold.value -= defenseCost.value
    defense.value += 1
    defenseCost.value = Math.floor(defenseCost.value * 1.2)
  }
}

const upgradeCritRate = () => {
  if (gold.value >= critRateCost.value && critRate.value < 0.5) {
    gold.value -= critRateCost.value
    critRate.value = Math.min(critRate.value + 0.02, 0.5)
    critRateCost.value = Math.floor(critRateCost.value * 1.2)
  }
}

const gainExp = (amount) => {
  exp.value += amount
  if (exp.value >= expToNextLevel.value) {
    levelUp()
  }
}

const levelUp = () => {
  heroLevel.value++
  exp.value -= expToNextLevel.value
  expToNextLevel.value = Math.floor(expToNextLevel.value * 1.5)
  // 提升属性点奖励：从3点提升到5点
  levelUpPoints.value += 5
  
  // 提升升级奖励：获得更多金币和基础属性提升
  const levelUpGold = heroLevel.value * 100  // 从50提升到100
  gold.value += levelUpGold
  
  // 提升基础属性自动提升
  baseAttack.value += 5  // 从2提升到5
  heroMaxHp.value += 50  // 从20提升到50
  heroHp.value = heroMaxHp.value // 恢复满血
  defense.value += 3     // 从1提升到3
  
  console.log(`升级到${heroLevel.value}级！获得${levelUpGold}金币，基础属性大幅提升`)
  
  showUpgradeModal.value = true
}

const closeModal = () => {
  showUpgradeModal.value = false
}

// 分配属性点
const assignAttribute = (type) => {
  if (levelUpPoints.value <= 0) return
  
  switch(type) {
    case 'attack':
      baseAttack.value += 5  // 从2提升到5
      break
    case 'defense':
      defense.value += 3     // 从1提升到3
      break
    case 'crit':
      critRate.value = Math.min(critRate.value + 0.05, 0.5)  // 从0.02提升到0.05
      break
    case 'health':
      heroMaxHp.value += 25   // 从10提升到25
      heroHp.value += 25
      break
  }
  
  levelUpPoints.value--
  console.log(`分配属性点到${type}，剩余点数: ${levelUpPoints.value}`)
}

// 战斗逻辑
let battleInterval
const lastKillReward = ref({ gold: 0, exp: 0, show: false })

// 主角攻击敌人
const performAttack = () => {
  if (isGameOver.value) return
  
  const target = currentTarget.value
  if (!target) {
    // 所有敌人都被击败，进入下一关
    nextLevel()
    return
  }

  const isCritical = Math.random() < totalCritRate.value
  const damage = Math.floor(totalAttack.value * (isCritical ? 2 : 1))
  target.hp = Math.max(0, target.hp - damage)

  showDamageFeedback(damage, isCritical)
  
  // 显示策略加成信息
  const strategyInfo = strategyMultipliers[currentStrategy.value]
  console.log(`攻击伤害: ${damage} (${isCritical ? '暴击！' : '普通'})`)
  console.log(`当前策略: ${currentStrategy.value}`)
  console.log(`攻击加成: ${(strategyInfo.attack * 100 - 100).toFixed(0)}%, 暴击加成: ${(strategyInfo.critRate * 100 - 100).toFixed(0)}%`)

  // 击杀奖励
  if (target && target.hp <= 0 && target.hp > -1) {
    const baseReward = currentLevelData.value.rewardMultiplier
    // 提升奖励：基础金币从10-14提升到20-30，基础经验从20-30提升到40-60
    const rewardGold = Math.floor((20 + Math.floor(Math.random() * 11)) * baseReward * 1.5)
    const rewardExp = Math.floor((40 + Math.floor(Math.random() * 21)) * baseReward * 1.5)
    
    gold.value += rewardGold
    gainExp(rewardExp)
    
    console.log(`击杀奖励：金币+${rewardGold}，经验+${rewardExp}`)
    
    lastKillReward.value = { gold: rewardGold, exp: rewardExp, show: true }
    setTimeout(() => lastKillReward.value.show = false, 2000)
    
    target.hp = -1
    
    // 检查是否所有敌人都被击败
    setTimeout(() => {
      if (!currentTarget.value) {
        nextLevel()
      }
    }, 1000)
  }
}

// 敌人攻击主角
const enemyAttack = () => {
  if (isGameOver.value) return
  
  const target = currentTarget.value
  if (!target) return

  // 触发敌人攻击动画
  triggerEnemyAttackAnimation()
  
  // 应用策略加成到防御计算
  const enemyDamage = Math.max(target.attack - totalDefense.value, 1)
  heroHp.value = Math.max(0, heroHp.value - enemyDamage)
  
  // 添加伤害数字显示
  const randomX = Math.random() * 200 + 300
  const randomY = Math.random() * 100 + 150
  addDamageNumber(enemyDamage, randomX, randomY, false)
  
  console.log(`${target.name}对你造成${enemyDamage}点伤害，剩余HP: ${heroHp.value}`)
  console.log(`当前策略: ${currentStrategy.value}, 防御加成: ${(strategyMultipliers[currentStrategy.value].defense * 100 - 100).toFixed(0)}%`)
  
  // 检查主角是否死亡
  if (heroHp.value <= 0) {
    gameOver()
  }
}

// 进入下一关
const nextLevel = () => {
  if (currentLevelIndex.value < levels.length - 1) {
    currentLevelIndex.value++
    initLevel()
    heroHp.value = heroMaxHp.value // 恢复满血
    console.log(`进入第${currentLevelData.value.level}关: ${currentLevelData.value.name}`)
  } else {
    // 通关所有关卡
    console.log('恭喜！通关所有关卡！')
    showVictoryModal.value = true
    // 通关奖励
    const victoryGold = 10000
    const victoryExp = 50000
    gold.value += victoryGold
    gainExp(victoryExp)
  }
}

// 游戏结束
const gameOver = () => {
  isGameOver.value = true
  console.log('游戏结束！主角死亡，自动重新开始当前关卡')
  
  // 延迟1秒后自动重新开始当前关卡
  setTimeout(() => {
    restartLevel()
  }, 1000)
}

// 重新开始当前关卡
const restartLevel = () => {
  initLevel()
  heroHp.value = heroMaxHp.value
  console.log('重新开始当前关卡')
}

// 添加伤害数字
const addDamageNumber = (damage, x, y, isCrit = false) => {
  const id = Date.now() + Math.random()
  damageNumbers.value.push({
    id,
    damage,
    x,
    y,
    isCrit,
    opacity: 1
  })
  
  // 3秒后移除
  setTimeout(() => {
    const index = damageNumbers.value.findIndex(d => d.id === id)
    if (index > -1) {
      damageNumbers.value.splice(index, 1)
    }
  }, 3000)
}

// 更新伤害数字位置（用于动画）
const updateDamageNumbers = () => {
  damageNumbers.value.forEach(dmg => {
    dmg.y -= 1 // 向上移动
    dmg.opacity -= 0.01 // 逐渐消失
  })
}

// 攻击动画效果
const triggerAttackAnimation = () => {
  attackAnimation.value = true
  attackDirection.value = 'right'
  
  setTimeout(() => {
    attackAnimation.value = false
  }, 300)
}

// 敌人攻击动画
const triggerEnemyAttackAnimation = () => {
  enemyAttackAnimation.value = true
  
  setTimeout(() => {
    enemyAttackAnimation.value = false
  }, 300)
}

const showDamageFeedback = (damage, isCritical) => {
  // 触发攻击动画
  triggerAttackAnimation()
  
  // 添加伤害数字显示
  const randomX = Math.random() * 200 + 100
  const randomY = Math.random() * 100 + 50
  addDamageNumber(damage, randomX, randomY, isCritical)
  
  console.log(`造成${damage}点伤害${isCritical ? '（暴击！）' : ''}`)
}

// 原有技能系统方法
const useSkill = (skillName) => {
  const skill = skills.value.find(s => s.name === skillName)
  if (gold.value >= skill.cost && skill.cooldownRemaining === 0) {
    gold.value -= skill.cost
    skill.cooldownRemaining = skill.cooldown
    
    // 技能效果
    switch(skillName) {
      case '强力一击':
        attackBonus.value += 5
        setTimeout(() => attackBonus.value -= 5, 3000)
        break
      case '防御强化':
        defense.value += 3
        setTimeout(() => defense.value -= 3, 5000)
        break
      case '治疗术':
        heroHp.value = Math.min(heroHp.value + 30, heroMaxHp.value)
        break
      case '暴击提升':
        critRate.value += 0.15
        setTimeout(() => critRate.value -= 0.15, 4000)
        break
    }
  }
}

// 打开装备菜单
const openEquipmentMenu = (slotType) => {
  alert(`打开${slotType}装备菜单`)
}

// 游戏初始化
onMounted(() => {
  // 初始化第一关
  initLevel()
  
  // 技能冷却计时器
  setInterval(() => {
    skills.value.forEach(skill => {
      if (skill.cooldownRemaining > 0) {
        skill.cooldownRemaining--
      }
    })
  }, 1000)
  
  // 主角自动攻击计时器
  battleInterval = setInterval(performAttack, 1000)
  
  // 敌人攻击计时器（提升难度：从每2秒攻击一次提升到每1.5秒攻击一次）
  setInterval(enemyAttack, 1500)
  
  // 伤害数字更新定时器（每100毫秒更新一次）
  setInterval(updateDamageNumbers, 100)
})
</script>

<style scoped>
.page-container {
  display: flex;
  flex-direction: column;
  height: 100vh;
  background-color: #1a1a1a;
  padding: 20px;
  box-sizing: border-box;
}

.top-status {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 30px;
}

.level,
.gold {
  font-size: 1.4rem;
  color: #ffffff;
  font-weight: bold;
}

.game-over-warning {
  font-size: 1.4rem;
  color: #ff6b6b;
  font-weight: bold;
  animation: blink 1s infinite;
}

@keyframes blink {
  0%, 50% { opacity: 1; }
  51%, 100% { opacity: 0; }
}

.battle-area {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 40px;
  flex-shrink: 0;
}

.hero-section {
  display: flex;
  flex-direction: column;
  align-items: center;
  width: 200px;
}

.hero-image {
  width: 200px;
  height: 200px;
  margin-bottom: 20px;
  border-radius: 10px;
  transition: transform 0.3s ease;
}

.hero-image.attack-animation {
  animation: attackShake 0.3s ease;
}

@keyframes attackShake {
  0% { transform: translateX(0) scale(1); }
  25% { transform: translateX(20px) scale(1.1); }
  50% { transform: translateX(-10px) scale(1.05); }
  75% { transform: translateX(5px) scale(1.02); }
  100% { transform: translateX(0) scale(1); }
}

.enemy-list {
  display: flex;
  overflow-x: auto;
  padding: 20px 0;
  gap: 30px;
}

.enemy-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  text-align: center;
}

.enemy-image {
  width: 100px;
  height: 100px;
  margin-bottom: 10px;
  border-radius: 10px;
  transition: transform 0.3s ease;
}

.enemy-image.enemy-attack-animation {
  animation: enemyAttackShake 0.3s ease;
}

@keyframes enemyAttackShake {
  0% { transform: translateX(0) scale(1); }
  25% { transform: translateX(-10px) scale(1.1); }
  50% { transform: translateX(5px) scale(1.05); }
  75% { transform: translateX(-2px) scale(1.02); }
  100% { transform: translateX(0) scale(1); }
}

.health-bar-container {
  position: relative;
  width: 160px;
  height: 20px;
  margin-bottom: 10px;
}

.health-bar-bg {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background-color: #333333;
  border-radius: 10px;
}

.health-bar-fill {
  position: absolute;
  top: 0;
  left: 0;
  height: 100%;
  background-color: #ff3b30;
  border-radius: 10px;
  transition: width 0.3s ease;
}

.hp-text {
  font-size: 1rem;
  color: #ffffff;
}

.status-display {
  display: flex;
  justify-content: space-between;
  margin-bottom: 40px;
  flex-shrink: 0;
}

.character-info,
.target-info {
  display: flex;
  align-items: center;
  background-color: rgba(255, 255, 255, 0.1);
  border-radius: 20px;
  padding: 20px;
  width: 48%;
}

.avatar {
  width: 80px;
  height: 80px;
  margin-right: 20px;
  border-radius: 50%;
}

.info-texts {
  display: flex;
  flex-direction: column;
}

.info-texts span {
  font-size: 1.2rem;
  color: #ffffff;
  margin-bottom: 5px;
}

.upgrade-panel {
  flex-grow: 1;
  display: flex;
  flex-direction: column;
  background-color: rgba(255, 255, 255, 0.1);
  border-radius: 20px;
  padding: 30px;
  box-sizing: border-box;
  margin-bottom: 30px;
}

.upgrade-buttons {
  display: flex;
  justify-content: space-between;
  margin-bottom: 40px;
  gap: 20px;
}

.upgrade-btn {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  background-color: #4a90e2;
  border-radius: 15px;
  padding: 20px;
  width: 30%;
  height: 120px;
  border: none;
  color: white;
  cursor: pointer;
  transition: transform 0.2s ease;
}

.upgrade-btn:hover {
  transform: translateY(-2px);
}

.upgrade-btn .icon {
  font-size: 1.5rem;
  margin-bottom: 10px;
}

.upgrade-btn span {
  font-size: 1rem;
  text-align: center;
}

.exp-bar-container {
  position: relative;
  width: 100%;
  height: 30px;
}

.exp-bar-container span {
  font-size: 1.2rem;
  color: #ffffff;
  margin-bottom: 10px;
  display: block;
}

.exp-bar-bg {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background-color: #333333;
  border-radius: 15px;
}

.exp-bar-fill {
  position: absolute;
  top: 0;
  left: 0;
  height: 100%;
  background-color: #7dbcea;
  border-radius: 15px;
  transition: width 0.3s ease;
}

.modal-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background-color: rgba(0, 0, 0, 0.7);
  display: flex;
  justify-content: center;
  align-items: center;
  z-index: 1000;
}

.modal-content {
  background-color: #2c2c2c;
  border-radius: 20px;
  padding: 40px;
  width: 80%;
  max-width: 400px;
  text-align: center;
}

.modal-title {
  font-size: 1.8rem;
  color: #ffd700;
  font-weight: bold;
  margin-bottom: 20px;
  display: block;
}

.modal-content span {
  font-size: 1.4rem;
  color: #ffffff;
  margin-bottom: 20px;
  display: block;
}

.close-modal-btn {
  background-color: #4cd964;
  border-radius: 10px;
  padding: 20px;
  margin-top: 20px;
  font-size: 1.4rem;
  color: #ffffff;
  border: none;
  cursor: pointer;
  width: 100%;
}

/* 升级奖励样式 */
.reward-info {
  font-size: 1.2rem;
  color: #ffd700;
  font-weight: bold;
  margin-bottom: 10px;
  display: block;
}

.attribute-points {
  font-size: 1.3rem;
  color: #74b9ff;
  font-weight: bold;
  margin: 15px 0;
  display: block;
}

.attribute-buttons {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 10px;
  margin: 20px 0;
}

.attr-btn {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  background: linear-gradient(135deg, #74b9ff, #0984e3);
  border: none;
  border-radius: 8px;
  padding: 15px;
  color: white;
  cursor: pointer;
  transition: transform 0.2s ease;
}

.attr-btn:hover {
  transform: translateY(-2px);
}

.attr-btn .icon {
  font-size: 1.5rem;
  margin-bottom: 5px;
}

.attr-btn span {
  font-size: 0.9rem;
  text-align: center;
}

/* 通关胜利样式 */
.victory-content {
  background: linear-gradient(135deg, #ffd700, #ff6b6b, #74b9ff);
  border-radius: 20px;
  padding: 40px;
  width: 80%;
  max-width: 500px;
  text-align: center;
  box-shadow: 0 15px 50px rgba(255, 215, 0, 0.7);
  border: 5px solid #ffffff;
  animation: victoryGlow 2s infinite;
}

.victory-title {
  font-size: 2.5rem;
  color: #ffffff;
  font-weight: bold;
  margin-bottom: 20px;
  display: block;
  text-shadow: 3px 3px 6px rgba(0, 0, 0, 0.5);
}

.victory-text {
  font-size: 1.8rem;
  color: #ffffff;
  margin-bottom: 15px;
  display: block;
  font-weight: bold;
}

.victory-reward {
  font-size: 1.4rem;
  color: #ffd700;
  margin-bottom: 15px;
  display: block;
  font-weight: bold;
}

.victory-congrats {
  font-size: 1.6rem;
  color: #ffffff;
  margin-bottom: 25px;
  display: block;
  font-weight: bold;
}

.victory-btn {
  background: linear-gradient(135deg, #4cd964, #2ecc71);
  border: none;
  border-radius: 10px;
  padding: 15px 30px;
  font-size: 1.4rem;
  color: #ffffff;
  cursor: pointer;
  font-weight: bold;
  width: 100%;
}

@keyframes victoryGlow {
  0%, 100% { box-shadow: 0 15px 50px rgba(255, 215, 0, 0.7); }
  50% { box-shadow: 0 15px 80px rgba(255, 215, 0, 1); }
}

/* 击杀奖励样式 */
.reward-overlay {
  position: fixed;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  z-index: 1001;
  animation: rewardPop 2s ease-out;
}

.reward-content {
  background: linear-gradient(135deg, #ffd700, #ff6b6b);
  border-radius: 20px;
  padding: 30px;
  text-align: center;
  box-shadow: 0 10px 30px rgba(255, 215, 0, 0.5);
  border: 3px solid #ffffff;
}

.reward-title {
  font-size: 1.8rem;
  font-weight: bold;
  color: #ffffff;
  margin-bottom: 15px;
  display: block;
  text-shadow: 2px 2px 4px rgba(0, 0, 0, 0.5);
}

.reward-content span {
  font-size: 1.4rem;
  color: #ffffff;
  margin-bottom: 10px;
  display: block;
  font-weight: bold;
}

@keyframes rewardPop {
  0% {
    opacity: 0;
    transform: translate(-50%, -50%) scale(0.5);
  }
  20% {
    opacity: 1;
    transform: translate(-50%, -50%) scale(1.1);
  }
  40% {
    transform: translate(-50%, -50%) scale(1);
  }
  80% {
    opacity: 1;
    transform: translate(-50%, -50%) scale(1);
  }
  100% {
    opacity: 0;
    transform: translate(-50%, -50%) scale(0.8);
  }
}

/* 伤害数字样式 */
.damage-numbers-container {
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  pointer-events: none;
  z-index: 999;
}

.damage-number {
  position: absolute;
  font-size: 1.8rem;
  font-weight: bold;
  text-shadow: 2px 2px 4px rgba(0, 0, 0, 0.8);
  animation: damageFloat 3s ease-out forwards;
}

@keyframes damageFloat {
  0% {
    transform: translateY(0) scale(1);
    opacity: 1;
  }
  100% {
    transform: translateY(-100px) scale(1.2);
    opacity: 0;
  }
}

/* 装备系统样式 */
.equipment-section {
  background: rgba(255, 255, 255, 0.95);
  border-radius: 20px;
  padding: 30px;
  margin-bottom: 30px;
  box-shadow: 0 8px 32px rgba(0, 0, 0, 0.1);
}

.equipment-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 20px;
  margin-bottom: 30px;
}

.equipment-slot {
  background: rgba(255, 255, 255, 0.8);
  border-radius: 15px;
  padding: 20px;
  text-align: center;
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.1);
  border: 2px solid #e0e0e0;
}

.equipment-item {
  font-size: 1.2rem;
  font-weight: bold;
  color: #333;
  margin: 10px 0;
  min-height: 24px;
}

.equipment-stats {
  font-size: 0.9rem;
  color: #666;
  margin: 5px 0;
}

.equipment-stats span {
  display: block;
  margin: 2px 0;
}

.equipment-buttons {
  display: flex;
  flex-direction: column;
  gap: 8px;
  margin-top: 10px;
}

.btn-danger {
  background-color: #ff6b6b;
  color: white;
  border: none;
  border-radius: 8px;
  padding: 8px 12px;
  cursor: pointer;
  font-size: 0.9rem;
}

.btn-danger:hover {
  background-color: #ff5252;
}

.total-equipment-stats {
  background: rgba(74, 144, 226, 0.1);
  border-radius: 15px;
  padding: 20px;
  border: 2px solid #4a90e2;
}

.total-equipment-stats h4 {
  color: #4a90e2;
  margin-bottom: 10px;
  text-align: center;
}

.stats-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(150px, 1fr));
  gap: 10px;
}

.stats-grid span {
  background: rgba(255, 255, 255, 0.8);
  border-radius: 8px;
  padding: 8px 12px;
  text-align: center;
  font-weight: bold;
  color: #333;
}

/* 战斗策略样式 */
.strategy-section {
  background: rgba(255, 255, 255, 0.95);
  border-radius: 20px;
  padding: 30px;
  margin-bottom: 30px;
  box-shadow: 0 8px 32px rgba(0, 0, 0, 0.1);
}

.strategy-section h2 {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
  color: #333;
}

.current-strategy-indicator {
  font-size: 1rem;
  color: #4a90e2;
  font-weight: normal;
  background: rgba(74, 144, 226, 0.1);
  padding: 5px 12px;
  border-radius: 20px;
  border: 1px solid #4a90e2;
}

.strategy-buttons {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 15px;
  margin-bottom: 20px;
}

.strategy-btn {
  background: rgba(255, 255, 255, 0.8);
  border: 2px solid #ddd;
  border-radius: 12px;
  padding: 15px;
  cursor: pointer;
  transition: all 0.3s ease;
  text-align: center;
  font-size: 1rem;
  font-weight: bold;
  color: #333;
}

.strategy-btn:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.1);
  border-color: #4a90e2;
}

.strategy-btn.active {
  background: rgba(74, 144, 226, 0.1);
  border-color: #4a90e2;
  color: #4a90e2;
}

.strategy-btn small {
  display: block;
  font-size: 0.8rem;
  color: #666;
  margin-top: 5px;
  font-weight: normal;
}

.strategy-effects {
  background: rgba(74, 144, 226, 0.05);
  border-radius: 12px;
  padding: 15px;
  border: 1px solid rgba(74, 144, 226, 0.2);
}

.strategy-effects h4 {
  color: #4a90e2;
  margin-bottom: 10px;
  font-size: 0.9rem;
}

.effect-list {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
}

.effect-list span {
  background: rgba(74, 144, 226, 0.1);
  border-radius: 6px;
  padding: 4px 8px;
  font-size: 0.8rem;
  color: #4a90e2;
  font-weight: bold;
}

/* 装备商店样式 */
.equipment-shop {
  max-width: 600px;
  max-height: 80vh;
  overflow-y: auto;
}

.equipment-list {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
  gap: 15px;
  margin: 20px 0;
}

.equipment-item-shop {
  background: rgba(255, 255, 255, 0.9);
  border-radius: 12px;
  padding: 15px;
  border: 2px solid #ddd;
  transition: transform 0.2s ease;
}

.equipment-item-shop:hover {
  transform: translateY(-2px);
  border-color: #4a90e2;
}

.equip-info h4 {
  color: #333;
  margin-bottom: 8px;
}

.equip-stats {
  font-size: 0.9rem;
  color: #666;
  margin-bottom: 8px;
}

.equip-stats span {
  display: inline-block;
  background: rgba(74, 144, 226, 0.1);
  border-radius: 4px;
  padding: 2px 6px;
  margin-right: 5px;
  margin-bottom: 3px;
}

.equip-price {
  font-weight: bold;
  color: #ff6b6b;
  margin-bottom: 10px;
}

/* 原有技能样式 */
.skills-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
  gap: 20px;
  margin-bottom: 30px;
}

.skill-card {
  text-align: center;
  background: rgba(255, 255, 255, 0.95);
  border-radius: 12px;
  padding: 20px;
  box-shadow: 0 8px 32px rgba(0, 0, 0, 0.1);
}

@media (max-width: 768px) {
  .battle-area {
    flex-direction: column;
    gap: 20px;
  }
  
  .enemy-list {
    justify-content: center;
  }
  
  .status-display {
    flex-direction: column;
    gap: 20px;
  }
  
  .character-info,
  .target-info {
    width: 100%;
  }
  
  .upgrade-buttons {
    flex-direction: column;
  }
  
  .upgrade-btn {
    width: 100%;
  }
  
  .skills-grid {
    grid-template-columns: 1fr;
  }
}
</style>