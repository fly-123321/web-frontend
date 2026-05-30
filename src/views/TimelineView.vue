<script setup>
import { ref, computed, onMounted, onBeforeUnmount } from 'vue'
import { useRouter } from 'vue-router'
import * as echarts from 'echarts'
import { artifacts, dynasties } from '../api/mockData.js'

const router = useRouter()
const chartDom = ref(null)
const listDom = ref(null)
let chart = null

const selectedDynastyId = ref('')
const startYear = ref(-1600)
const endYear = ref(1912)

const dynastyStats = computed(() => {
  return dynasties.map(dynasty => {
    const count = artifacts.filter(item => item.dynastyId === dynasty.id).length

    return {
      ...dynasty,
      count
    }
  }).filter(item => {
    return item.endYear >= startYear.value && item.startYear <= endYear.value
  })
})

const filteredArtifacts = computed(() => {
  return artifacts.filter(item => {
    const dynasty = dynasties.find(d => d.id === item.dynastyId)
    if (!dynasty) return false

    const matchDynasty = selectedDynastyId.value
      ? item.dynastyId === selectedDynastyId.value
      : true

    const matchTime =
      dynasty.endYear >= startYear.value &&
      dynasty.startYear <= endYear.value

    return matchDynasty && matchTime
  })
})

const selectedDynastyName = computed(() => {
  const dynasty = dynasties.find(item => item.id === selectedDynastyId.value)
  return dynasty ? dynasty.nameZh : '全部时期'
})

function formatYear(year) {
  if (year < 0) {
    return `公元前${Math.abs(year)}年`
  }
  return `公元${year}年`
}

function renderChart() {
  if (!chartDom.value) return

  if (!chart) {
    chart = echarts.init(chartDom.value)

    chart.on('click', params => {
      const dynasty = dynastyStats.value[params.dataIndex]
      if (!dynasty) return

      selectedDynastyId.value = dynasty.id

      setTimeout(() => {
        if (listDom.value) {
          listDom.value.scrollIntoView({
            behavior: 'smooth',
            block: 'start'
          })
        }
      }, 100)
    })
  }

  chart.setOption({
    tooltip: {
      trigger: 'axis',
      formatter(params) {
        const index = params[0].dataIndex
        const item = dynastyStats.value[index]

        return `
          <b>${item.nameZh}</b><br/>
          时间：${formatYear(item.startYear)} - ${formatYear(item.endYear)}<br/>
          文物数量：${item.count}<br/>
          点击查看该时期文物列表
        `
      }
    },
    xAxis: {
      type: 'category',
      data: dynastyStats.value.map(item => item.nameZh)
    },
    yAxis: {
      type: 'value',
      name: '文物数量',
      minInterval: 1
    },
    series: [
      {
        name: '文物数量',
        type: 'bar',
        data: dynastyStats.value.map(item => item.count),
        barWidth: 42,
        itemStyle: {
          color: '#1a3a6b',
          borderRadius: [8, 8, 0, 0]
        },
        label: {
          show: true,
          position: 'top'
        }
      }
    ]
  })
}

function selectDynasty(id) {
  selectedDynastyId.value = id

  setTimeout(() => {
    if (listDom.value) {
      listDom.value.scrollIntoView({
        behavior: 'smooth',
        block: 'start'
      })
    }
  }, 100)
}

function searchByTime() {
  if (startYear.value > endYear.value) {
    const temp = startYear.value
    startYear.value = endYear.value
    endYear.value = temp
  }

  selectedDynastyId.value = ''
  renderChart()
}

function resetSearch() {
  selectedDynastyId.value = ''
  startYear.value = -1600
  endYear.value = 1912
  renderChart()
}

function goDetail(id) {
  router.push(`/artifacts/${id}`)
}

function resizeChart() {
  if (chart) chart.resize()
}

onMounted(() => {
  renderChart()
  window.addEventListener('resize', resizeChart)
})

onBeforeUnmount(() => {
  window.removeEventListener('resize', resizeChart)
  if (chart) {
    chart.dispose()
    chart = null
  }
})
</script>

<template>
  <div class="timeline-page">
    <h2>文物时间轴</h2>
    <p class="page-desc">
      以时间轴形式展示各历史时期文物分布，支持按朝代或自定义时间段筛选。
      点击时间节点可跳转至对应文物列表。
    </p>

    <div class="filter-box">
      <label>
        朝代：
        <select v-model="selectedDynastyId">
          <option value="">全部朝代</option>
          <option
            v-for="item in dynasties"
            :key="item.id"
            :value="item.id"
          >
            {{ item.nameZh }}
          </option>
        </select>
      </label>

      <label>
        开始年份：
        <input v-model.number="startYear" type="number" />
      </label>

      <label>
        结束年份：
        <input v-model.number="endYear" type="number" />
      </label>

      <button @click="searchByTime">筛选</button>
      <button class="reset-btn" @click="resetSearch">重置</button>
    </div>

    <div class="chart-box">
      <h3>各历史时期文物数量统计</h3>
      <div ref="chartDom" class="timeline-chart"></div>
    </div>

    <div class="timeline-box">
      <div
        v-for="item in dynastyStats"
        :key="item.id"
        class="timeline-node"
        :class="{ active: selectedDynastyId === item.id }"
        @click="selectDynasty(item.id)"
      >
        <div class="dot"></div>
        <h4>{{ item.nameZh }}</h4>
        <p>{{ formatYear(item.startYear) }} - {{ formatYear(item.endYear) }}</p>
        <span>{{ item.count }} 件文物</span>
      </div>
    </div>

    <div ref="listDom" class="artifact-list">
      <h3>{{ selectedDynastyName }}文物列表</h3>
      <p class="count">共 {{ filteredArtifacts.length }} 件</p>

      <div class="cards">
        <div
          v-for="item in filteredArtifacts"
          :key="item.id"
          class="artifact-card"
          @click="goDetail(item.id)"
        >
          <img :src="item.imageUrl" />

          <div class="card-info">
            <h4>{{ item.titleZh }}</h4>
            <p>{{ item.title }}</p>

            <div class="tags">
              <span>{{ item.dynastyName }}</span>
              <span>{{ item.typeName }}</span>
              <span>{{ item.museumName }}</span>
            </div>
          </div>
        </div>
      </div>

      <div v-if="filteredArtifacts.length === 0" class="empty">
        当前筛选条件下暂无文物
      </div>
    </div>
  </div>
</template>

<style scoped>
.timeline-page {
  padding: 24px;
}

.timeline-page h2 {
  color: #1a3a6b;
  margin-bottom: 8px;
}

.page-desc {
  color: #666;
  margin-bottom: 20px;
}

.filter-box {
  display: flex;
  gap: 14px;
  align-items: center;
  flex-wrap: wrap;
  background: #fff;
  padding: 16px;
  border-radius: 12px;
  margin-bottom: 20px;
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.06);
}

.filter-box select,
.filter-box input {
  height: 34px;
  padding: 0 8px;
  border: 1px solid #ddd;
  border-radius: 6px;
}

.filter-box button {
  height: 34px;
  padding: 0 16px;
  border: none;
  border-radius: 6px;
  background: #1a3a6b;
  color: white;
  cursor: pointer;
}

.filter-box .reset-btn {
  background: #888;
}

.chart-box {
  background: #fff;
  padding: 18px;
  border-radius: 12px;
  margin-bottom: 20px;
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.06);
}

.chart-box h3 {
  color: #1a3a6b;
  margin-bottom: 12px;
}

.timeline-chart {
  width: 100%;
  height: 360px;
}

.timeline-box {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 16px;
  margin-bottom: 24px;
}

.timeline-node {
  background: #fff;
  padding: 16px;
  border-radius: 12px;
  border: 1px solid #e5e5e5;
  cursor: pointer;
  transition: 0.2s;
}

.timeline-node:hover,
.timeline-node.active {
  border-color: #1a3a6b;
  box-shadow: 0 6px 18px rgba(26, 58, 107, 0.18);
  transform: translateY(-2px);
}

.dot {
  width: 12px;
  height: 12px;
  background: #1a3a6b;
  border-radius: 50%;
  margin-bottom: 10px;
}

.timeline-node h4 {
  color: #1a3a6b;
  margin-bottom: 6px;
}

.timeline-node p {
  color: #666;
  font-size: 13px;
}

.timeline-node span {
  color: #b23b3b;
  font-weight: bold;
}

.artifact-list {
  background: #fff;
  padding: 18px;
  border-radius: 12px;
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.06);
}

.artifact-list h3 {
  color: #1a3a6b;
}

.count {
  color: #888;
  margin-bottom: 16px;
}

.cards {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 16px;
}

.artifact-card {
  display: flex;
  gap: 14px;
  padding: 12px;
  border-radius: 12px;
  border: 1px solid #eee;
  cursor: pointer;
  transition: 0.2s;
}

.artifact-card:hover {
  border-color: #1a3a6b;
  box-shadow: 0 6px 18px rgba(26, 58, 107, 0.12);
}

.artifact-card img {
  width: 120px;
  height: 90px;
  object-fit: cover;
  border-radius: 8px;
}

.card-info h4 {
  margin-bottom: 4px;
  color: #333;
}

.card-info p {
  color: #888;
  font-size: 13px;
  margin-bottom: 10px;
}

.tags {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
}

.tags span {
  background: #edf2ff;
  color: #1a3a6b;
  padding: 3px 8px;
  border-radius: 6px;
  font-size: 12px;
}

.empty {
  text-align: center;
  color: #999;
  padding: 60px 0;
}

@media (max-width: 900px) {
  .timeline-box {
    grid-template-columns: repeat(2, 1fr);
  }

  .cards {
    grid-template-columns: 1fr;
  }
}

@media (max-width: 560px) {
  .timeline-box {
    grid-template-columns: 1fr;
  }

  .artifact-card {
    flex-direction: column;
  }

  .artifact-card img {
    width: 100%;
    height: 160px;
  }
}
</style>