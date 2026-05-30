<template>
  <div v-if="artifact">
    <el-button @click="router.back()" style="margin-bottom:16px">← 返回</el-button>

    <div class="detail-layout">
      <!-- 左侧图片 -->
      <div class="img-side">
        <img
          :src="artifact.imageUrl"
          :alt="artifact.titleZh"
          class="main-img"
          @error="e=>e.target.src='https://picsum.photos/400/300?random='+artifact.id"
          @click="showFullImg=true"
        />
        <div style="text-align:center;margin-top:8px;color:#888;font-size:13px">点击图片可全屏查看</div>
      </div>

      <!-- 右侧信息 -->
      <div class="info-side">
        <h1>{{ artifact.titleZh }}</h1>
        <p style="color:#888;margin-bottom:16px;font-size:14px">{{ artifact.title }}</p>
        <el-descriptions :column="1" border size="small">
          <el-descriptions-item label="朝代">{{ artifact.dynastyName }}</el-descriptions-item>
          <el-descriptions-item label="文物类型">{{ artifact.typeName }}</el-descriptions-item>
          <el-descriptions-item label="材质">{{ artifact.materialName }}</el-descriptions-item>
          <el-descriptions-item label="年代">{{ artifact.period }}</el-descriptions-item>
          <el-descriptions-item label="尺寸">{{ artifact.dimensions }}</el-descriptions-item>
          <el-descriptions-item label="作者">{{ artifact.artistName }}</el-descriptions-item>
          <el-descriptions-item label="收藏博物馆">{{ artifact.museumName }}</el-descriptions-item>
          <el-descriptions-item label="收藏地点">{{ artifact.location }}</el-descriptions-item>
          <el-descriptions-item label="馆藏编号">{{ artifact.accessionNumber }}</el-descriptions-item>
          <el-descriptions-item label="数据采集时间">{{ artifact.crawlDate }}</el-descriptions-item>
        </el-descriptions>

        <div style="margin-top:20px">
          <h3 style="margin-bottom:8px">文物介绍</h3>
          <p style="line-height:1.9;color:#444;font-size:14px">{{ artifact.descriptionZh }}</p>
        </div>
      </div>
    </div>

    <!-- 知识图谱关联实体 -->
    <div class="section" v-if="graphNodes.length">
      <h3>🔗 知识图谱关联实体</h3>
      <p style="color:#888;font-size:13px;margin:8px 0 16px">该文物在知识图谱中的关联关系</p>
      <div class="triples">
        <div class="triple-item" v-for="(link,i) in graphLinks" :key="i">
          <span class="node artifact">{{ artifact.titleZh }}</span>
          <span class="arrow">──{{ link.relation }}──▶</span>
          <span class="node" :class="getNodeClass(link.target)">{{ getNodeName(link.target) }}</span>
        </div>
      </div>
      <div class="related-tags" style="margin-top:16px">
        <span style="font-size:13px;color:#666;margin-right:8px">关联节点：</span>
        <el-tag v-for="node in graphNodes" :key="node.id" :type="getTagType(node.group)" style="margin:4px">
          {{ node.name }}
        </el-tag>
      </div>
    </div>

    <!-- 评论区 -->
    <div class="section">
      <h3>💬 用户评论</h3>
      <div v-if="comments.length">
        <div class="comment" v-for="c in comments" :key="c.id">
          <div class="comment-header">
            <span class="nickname">{{ c.nickname }}</span>
            <span class="time">{{ c.createdAt }}</span>
          </div>
          <p style="margin-top:6px;color:#444;font-size:14px">{{ c.content }}</p>
        </div>
      </div>
      <el-empty v-else description="暂无评论" :image-size="60" />
      <div style="margin-top:16px">
        <el-input v-model="newComment" type="textarea" :rows="3" placeholder="发表你的评论..." />
        <el-button type="primary" style="margin-top:8px" @click="submitComment">提交评论</el-button>
      </div>
    </div>

    <!-- 全屏图片弹窗 -->
    <el-dialog v-model="showFullImg" width="80%" align-center>
      <img :src="artifact.imageUrl" style="width:100%;border-radius:8px" @error="e=>e.target.src='https://picsum.photos/800/600?random='+artifact.id" />
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { getArtifactById, getComments, postComment, getArtifactGraph } from '../api/mockService.js'
import { ElMessage } from 'element-plus'

const route = useRoute(), router = useRouter()
const artifact = ref(null), comments = ref([]), newComment = ref('')
const showFullImg = ref(false)
const graphNodes = ref([]), graphLinks = ref([])

onMounted(async () => {
  const id = route.params.id
  artifact.value = (await getArtifactById(id)).data
  comments.value = (await getComments({ artifactId: id })).data.records
  const graphRes = await getArtifactGraph(id)
  graphNodes.value = graphRes.data.nodes.filter(n => n.id !== `a${id}`)
  graphLinks.value = graphRes.data.links
})

const getNodeName = (nodeId) => {
  const node = graphNodes.value.find(n => n.id === nodeId)
  return node ? node.name : nodeId
}
const getNodeClass = (nodeId) => {
  const node = graphNodes.value.find(n => n.id === nodeId)
  return node ? node.group : ''
}
const getTagType = (group) => {
  const map = { museum: '', dynasty: 'success', type: 'warning', artist: 'danger' }
  return map[group] || 'info'
}
const submitComment = async () => {
  if (!newComment.value) return ElMessage.warning('请输入评论内容')
  await postComment({ artifactId: route.params.id, content: newComment.value })
  ElMessage.success('评论提交成功，等待审核！')
  newComment.value = ''
}
</script>

<style scoped>
.detail-layout { display:grid; grid-template-columns:1fr 1fr; gap:32px; margin-bottom:32px; }
.main-img { width:100%; border-radius:12px; object-fit:cover; cursor:zoom-in; transition:opacity .2s; }
.main-img:hover { opacity:0.9; }
h1 { font-size:22px; margin-bottom:4px; }
h3 { font-size:16px; font-weight:500; }
.section { background:white; border-radius:12px; padding:24px; margin-top:24px; border:0.5px solid #e0e0e0; }
.section h3 { margin-bottom:4px; }
.triples { display:flex; flex-direction:column; gap:10px; }
.triple-item { display:flex; align-items:center; gap:8px; font-size:14px; }
.node { padding:4px 12px; border-radius:20px; font-size:13px; font-weight:500; }
.node.artifact { background:#e8f0fe; color:#1a3a6b; }
.node.museum { background:#e6f4ea; color:#1e7e34; }
.node.dynasty { background:#fff3e0; color:#e65100; }
.node.type { background:#f3e5f5; color:#6a1b9a; }
.node.artist { background:#fce4ec; color:#880e4f; }
.arrow { color:#888; font-size:13px; }
.comment { background:#f8f9fa; border-radius:8px; padding:12px 16px; margin-top:12px; }
.comment-header { display:flex; justify-content:space-between; align-items:center; }
.nickname { font-weight:500; font-size:14px; }
.time { font-size:12px; color:#999; }
</style>