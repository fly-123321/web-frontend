<template>
  <div>
    <div class="banner">
      <h1>海外藏中国文物知识服务平台</h1>
      <p>探索散落在世界各地的中华文明瑰宝</p>
      <el-input v-model="keyword" placeholder="搜索文物名称、朝代、类型..." style="max-width:480px;margin-top:16px" @keyup.enter="goSearch">
        <template #append><el-button @click="goSearch">搜索</el-button></template>
      </el-input>
    </div>
    <div class="stats">
      <div class="stat-card"><div class="num">15</div><div class="label">件文物</div></div>
      <div class="stat-card"><div class="num">5</div><div class="label">家博物馆</div></div>
      <div class="stat-card"><div class="num">8</div><div class="label">个朝代</div></div>
      <div class="stat-card"><div class="num">3</div><div class="label">个国家</div></div>
    </div>
    <h2 style="margin:32px 0 16px">精选文物</h2>
    <div class="grid">
      <div class="card" v-for="a in list" :key="a.id" @click="router.push('/artifacts/'+a.id)">
        <div class="img-box"><img :src="a.imageUrl" :alt="a.titleZh" @error="e=>e.target.src='https://via.placeholder.com/300x200?text=暂无图片'" /></div>
        <div class="card-body">
          <div class="title">{{ a.titleZh }}</div>
          <div class="meta">{{ a.dynastyName }} · {{ a.typeName }}</div>
          <div class="museum">{{ a.museumName }}</div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { getArtifacts } from '../api/mockService.js'
const router = useRouter()
const keyword = ref('')
const list = ref([])
const goSearch = () => router.push('/search?keyword=' + keyword.value)
onMounted(async () => {
  const res = await getArtifacts({ pageSize: 6 })
  list.value = res.data.records
})
</script>

<style scoped>
.banner { background: #1a3a6b; color: white; text-align: center; padding: 48px 24px; border-radius: 12px; margin-bottom: 24px; }
.banner h1 { font-size: 28px; margin-bottom: 8px; }
.stats { display: grid; grid-template-columns: repeat(4,1fr); gap: 16px; margin-bottom: 24px; }
.stat-card { background: white; border-radius: 12px; padding: 24px; text-align: center; border: 0.5px solid #e0e0e0; }
.num { font-size: 32px; font-weight: bold; color: #1a3a6b; }
.label { color: #888; font-size: 14px; }
.grid { display: grid; grid-template-columns: repeat(3,1fr); gap: 20px; }
.card { background: white; border-radius: 12px; overflow: hidden; border: 0.5px solid #e0e0e0; cursor: pointer; transition: transform .2s; }
.card:hover { transform: translateY(-4px); }
.img-box { height: 180px; overflow: hidden; }
.img-box img { width: 100%; height: 100%; object-fit: cover; }
.card-body { padding: 12px 16px; }
.title { font-size: 15px; font-weight: 500; margin-bottom: 4px; }
.meta { font-size: 13px; color: #666; }
.museum { font-size: 12px; color: #999; margin-top: 4px; }
</style>