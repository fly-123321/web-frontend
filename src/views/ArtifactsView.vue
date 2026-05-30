<template>
  <div>
    <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:16px">
      <h2>文物浏览</h2>
      <div class="view-toggle">
        <el-button :type="viewMode==='card'?'primary':'default'" @click="viewMode='card'">🪟 卡片视图</el-button>
        <el-button :type="viewMode==='list'?'primary':'default'" @click="viewMode='list'">☰ 列表视图</el-button>
      </div>
    </div>

    <div class="filter-bar">
      <el-select v-model="filter.dynastyId" placeholder="朝代" clearable @change="load" style="width:120px">
        <el-option v-for="d in dynasties" :key="d.id" :label="d.nameZh" :value="d.id" />
      </el-select>
      <el-select v-model="filter.typeId" placeholder="文物类型" clearable @change="load" style="width:120px">
        <el-option v-for="t in types" :key="t.id" :label="t.name" :value="t.id" />
      </el-select>
      <el-select v-model="filter.museumId" placeholder="博物馆" clearable @change="load" style="width:160px">
        <el-option v-for="m in museums" :key="m.id" :label="m.nameZh" :value="m.id" />
      </el-select>
      <el-select v-model="filter.materialId" placeholder="材质" clearable @change="load" style="width:120px">
        <el-option v-for="m in materials" :key="m.id" :label="m.name" :value="m.id" />
      </el-select>
      <el-select v-model="filter.sortBy" placeholder="排序方式" clearable @change="load" style="width:140px">
        <el-option label="按名称排序" value="name" />
        <el-option label="按年代排序" value="dynasty" />
        <el-option label="按更新时间" value="date" />
      </el-select>
      <el-input v-model="filter.keyword" placeholder="搜索文物名称..." clearable @keyup.enter="load" style="width:180px">
        <template #append><el-button @click="load">搜索</el-button></template>
      </el-input>
    </div>

    <div style="color:#888;font-size:13px;margin-bottom:12px">共找到 {{ total }} 件文物</div>

    <!-- 卡片视图 -->
    <div v-if="viewMode==='card'" class="grid">
      <div class="card" v-for="a in list" :key="a.id" @click="router.push('/artifacts/'+a.id)">
        <div class="img-box">
          <img :src="a.imageUrl" :alt="a.titleZh" @error="e=>e.target.src='https://picsum.photos/400/300?random='+a.id" />
        </div>
        <div class="card-body">
          <div class="title">{{ a.titleZh }}</div>
          <div class="meta">{{ a.dynastyName }} · {{ a.typeName }} · {{ a.materialName }}</div>
          <div class="museum">{{ a.museumName }}</div>
        </div>
      </div>
    </div>

    <!-- 列表视图 -->
    <div v-else>
      <el-table :data="list" style="width:100%" @row-click="row=>router.push('/artifacts/'+row.id)" row-style="cursor:pointer">
        <el-table-column label="文物名称" min-width="180">
          <template #default="{row}">
            <div style="display:flex;align-items:center;gap:10px">
              <img :src="row.imageUrl" style="width:48px;height:48px;object-fit:cover;border-radius:6px" @error="e=>e.target.src='https://picsum.photos/48/48?random='+row.id" />
              <div>
                <div style="font-weight:500">{{ row.titleZh }}</div>
                <div style="font-size:12px;color:#999">{{ row.title }}</div>
              </div>
            </div>
          </template>
        </el-table-column>
        <el-table-column label="朝代" prop="dynastyName" width="90" />
        <el-table-column label="类型" prop="typeName" width="90" />
        <el-table-column label="材质" prop="materialName" width="90" />
        <el-table-column label="收藏博物馆" prop="museumName" min-width="150" />
        <el-table-column label="收藏地" prop="location" min-width="110" />
        <el-table-column label="更新时间" prop="crawlDate" width="110" />
        <el-table-column label="操作" width="80">
          <template #default="{row}">
            <el-button size="small" type="primary" text @click.stop="router.push('/artifacts/'+row.id)">详情</el-button>
          </template>
        </el-table-column>
      </el-table>
    </div>

    <el-pagination
      style="margin-top:24px"
      :total="total"
      :page-size="12"
      layout="total, prev, pager, next"
      @current-change="p=>{filter.page=p;load()}"
    />
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { getArtifacts, getDynasties, getArtifactTypes, getMuseums, getMaterials } from '../api/mockService.js'
const router = useRouter()
const viewMode = ref('card')
const list = ref([]), total = ref(0)
const dynasties = ref([]), types = ref([]), museums = ref([]), materials = ref([])
const filter = ref({ page: 1, pageSize: 12, dynastyId: null, typeId: null, museumId: null, materialId: null, sortBy: null, keyword: '' })
const load = async () => {
  const res = await getArtifacts(filter.value)
  list.value = res.data.records
  total.value = res.data.total
}
onMounted(async () => {
  load()
  dynasties.value = (await getDynasties()).data
  types.value = (await getArtifactTypes()).data
  museums.value = (await getMuseums()).data.records
  materials.value = (await getMaterials()).data
})
</script>

<style scoped>
.filter-bar { display:flex; gap:10px; margin-bottom:16px; flex-wrap:wrap; align-items:center; }
.view-toggle { display:flex; gap:8px; }
.grid { display:grid; grid-template-columns:repeat(3,1fr); gap:20px; }
.card { background:white; border-radius:12px; overflow:hidden; border:0.5px solid #e0e0e0; cursor:pointer; transition:transform .2s; }
.card:hover { transform:translateY(-4px); }
.img-box { height:180px; overflow:hidden; }
.img-box img { width:100%; height:100%; object-fit:cover; }
.card-body { padding:12px 16px; }
.title { font-size:15px; font-weight:500; margin-bottom:4px; }
.meta { font-size:13px; color:#666; }
.museum { font-size:12px; color:#999; margin-top:4px; }
</style>