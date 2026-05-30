<script setup>
import { ref, onMounted, onBeforeUnmount } from 'vue'
import { useRouter } from 'vue-router'
import * as echarts from 'echarts'
import { artifacts } from '../api/mockData.js'

const router = useRouter()
const chartDom = ref(null)
let chart = null

const selectedArtifact = ref(null)
const expandedIds = ref([])

function buildGraphData() {
  const nodes = []
  const links = []
  const nodeMap = new Map()

  function addNode(node) {
    if (!nodeMap.has(node.id)) {
      nodeMap.set(node.id, node)
      nodes.push(node)
    }
  }

  artifacts.forEach(item => {
    const artifactNodeId = `artifact-${item.id}`

    addNode({
      id: artifactNodeId,
      name: item.titleZh,
      category: '文物',
      symbolSize: 55,
      itemStyle: { color: '#b23b3b' },
      data: item
    })

    const dynastyNodeId = `dynasty-${item.dynastyName}`
    const typeNodeId = `type-${item.typeName}`

    addNode({
      id: dynastyNodeId,
      name: item.dynastyName,
      category: '朝代',
      symbolSize: 42,
      itemStyle: { color: '#5470c6' }
    })

    addNode({
      id: typeNodeId,
      name: item.typeName,
      category: '类型',
      symbolSize: 40,
      itemStyle: { color: '#91cc75' }
    })

    links.push({
      source: artifactNodeId,
      target: dynastyNodeId,
      name: '所属朝代'
    })

    links.push({
      source: artifactNodeId,
      target: typeNodeId,
      name: '文物类型'
    })

    if (expandedIds.value.includes(item.id)) {
      const museumNodeId = `museum-${item.museumName}`
      const materialNodeId = `material-${item.materialName}`
      const locationNodeId = `location-${item.location}`

      addNode({
        id: museumNodeId,
        name: item.museumName,
        category: '博物馆',
        symbolSize: 38,
        itemStyle: { color: '#fac858' }
      })

      addNode({
        id: materialNodeId,
        name: item.materialName,
        category: '材质',
        symbolSize: 35,
        itemStyle: { color: '#ee6666' }
      })

      addNode({
        id: locationNodeId,
        name: item.location,
        category: '地点',
        symbolSize: 35,
        itemStyle: { color: '#73c0de' }
      })

      links.push({
        source: artifactNodeId,
        target: museumNodeId,
        name: '收藏机构'
      })

      links.push({
        source: artifactNodeId,
        target: materialNodeId,
        name: '材质'
      })

      links.push({
        source: artifactNodeId,
        target: locationNodeId,
        name: '现藏地'
      })
    }
  })

  return { nodes, links }
}

function renderGraph() {
  if (!chartDom.value) return

  if (!chart) {
    chart = echarts.init(chartDom.value)

    chart.on('click', params => {
      if (params.dataType !== 'node') return
      if (!params.data.id.startsWith('artifact-')) return

      const item = params.data.data
      selectedArtifact.value = item

      if (expandedIds.value.includes(item.id)) {
        expandedIds.value = expandedIds.value.filter(id => id !== item.id)
      } else {
        expandedIds.value.push(item.id)
      }

      renderGraph()
    })
  }

  const { nodes, links } = buildGraphData()

  chart.setOption({
    tooltip: {
      trigger: 'item',
      formatter(params) {
        if (params.dataType === 'edge') {
          return `关系：${params.data.name}`
        }

        const item = params.data.data

        if (item) {
          return `
            <b>${item.titleZh}</b><br/>
            英文名：${item.title}<br/>
            朝代：${item.dynastyName}<br/>
            类型：${item.typeName}<br/>
            材质：${item.materialName}<br/>
            馆藏：${item.museumName}<br/>
            点击节点可展开更多关系
          `
        }

        return params.data.name
      }
    },
    legend: {
      top: 10,
      data: ['文物', '朝代', '类型', '博物馆', '材质', '地点']
    },
    series: [
      {
        type: 'graph',
        layout: 'force',
        roam: true,
        draggable: true,
        data: nodes,
        links: links,
        categories: [
          { name: '文物' },
          { name: '朝代' },
          { name: '类型' },
          { name: '博物馆' },
          { name: '材质' },
          { name: '地点' }
        ],
        label: {
          show: true,
          position: 'right',
          formatter: '{b}'
        },
        edgeLabel: {
          show: true,
          formatter: params => params.data.name,
          fontSize: 11
        },
        lineStyle: {
          color: '#999',
          width: 1.5,
          curveness: 0.2
        },
        force: {
          repulsion: 260,
          edgeLength: 120
        },
        emphasis: {
          focus: 'adjacency'
        }
      }
    ]
  })
}

function goDetail() {
  if (!selectedArtifact.value) return
  router.push(`/artifacts/${selectedArtifact.value.id}`)
}

function resizeChart() {
  if (chart) chart.resize()
}

onMounted(() => {
  renderGraph()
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
  <div class="graph-page">
    <h2>知识图谱关系图</h2>
    <p class="page-desc">
      通过力导向图展示文物、朝代、类型、博物馆、材质、地点之间的关系。
      支持缩放、拖拽、悬停查看属性，点击文物节点可展开更多关系。
    </p>

    <div class="main-layout">
      <div class="chart-box">
        <div ref="chartDom" class="graph-chart"></div>
      </div>

      <div class="info-box">
        <h3>文物详情</h3>

        <div v-if="selectedArtifact">
          <img :src="selectedArtifact.imageUrl" class="artifact-img" />

          <h4>{{ selectedArtifact.titleZh }}</h4>
          <p class="en-name">{{ selectedArtifact.title }}</p>

          <p><b>朝代：</b>{{ selectedArtifact.dynastyName }}</p>
          <p><b>类型：</b>{{ selectedArtifact.typeName }}</p>
          <p><b>材质：</b>{{ selectedArtifact.materialName }}</p>
          <p><b>馆藏：</b>{{ selectedArtifact.museumName }}</p>
          <p><b>地点：</b>{{ selectedArtifact.location }}</p>

          <p class="desc">{{ selectedArtifact.descriptionZh }}</p>

          <button class="detail-btn" @click="goDetail">
            查看详情
          </button>
        </div>

        <div v-else class="empty">
          请点击左侧文物节点
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.graph-page {
  padding: 24px;
}

.graph-page h2 {
  color: #1a3a6b;
  margin-bottom: 8px;
}

.page-desc {
  color: #666;
  margin-bottom: 20px;
}

.main-layout {
  display: grid;
  grid-template-columns: 1fr 320px;
  gap: 20px;
}

.chart-box {
  background: #fff;
  border-radius: 12px;
  padding: 16px;
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.06);
}

.graph-chart {
  width: 100%;
  height: 650px;
}

.info-box {
  background: #fff;
  border-radius: 12px;
  padding: 18px;
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.06);
}

.info-box h3 {
  margin-bottom: 16px;
  color: #1a3a6b;
}

.artifact-img {
  width: 100%;
  height: 180px;
  object-fit: cover;
  border-radius: 10px;
  margin-bottom: 12px;
}

.en-name {
  color: #888;
  font-size: 13px;
}

.desc {
  margin-top: 12px;
  line-height: 1.7;
  color: #666;
}

.detail-btn {
  margin-top: 12px;
  width: 100%;
  height: 36px;
  border: none;
  border-radius: 8px;
  background: #1a3a6b;
  color: white;
  cursor: pointer;
}

.empty {
  color: #999;
  text-align: center;
  padding: 80px 0;
}

@media (max-width: 900px) {
  .main-layout {
    grid-template-columns: 1fr;
  }
}
</style>