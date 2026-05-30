// =============================================
// Mock API 服务 - 替换真实 Axios 请求
// 文件路径：src/api/mockService.js
//
// 使用方法：
//   把各模块的 api 文件里的 axios 调用，
//   改为引入这里对应的函数即可。
//   数据全部来自 mockData.js，模拟网络延迟 300ms。
// =============================================

import {
  artifacts, museums, dynasties, artifactTypes, materials,
  artists, comments, qaHistory, hotQuestions, graphData, statistics,
} from './mockData.js'

// 模拟网络延迟
const delay = (ms = 300) => new Promise(resolve => setTimeout(resolve, ms));

// 统一返回格式（与后端规范一致）
const ok = (data) => ({ code: 200, message: 'success', data });
const paginate = (list, page = 1, pageSize = 20) => ({
  records: list.slice((page - 1) * pageSize, page * pageSize),
  total: list.length,
  page,
  pageSize,
});

// 本地用户数据库
const getUsers = () => JSON.parse(localStorage.getItem('mock_users') || '[]')
const saveUsers = (users) => localStorage.setItem('mock_users', JSON.stringify(users))
// ========================
// 1. 文物相关接口
// ========================

/** GET /api/artifacts - 文物列表查询（支持筛选、分页） */
export async function getArtifacts({ page = 1, pageSize = 12, keyword, dynastyId, typeId, museumId, materialId, sortBy } = {}) {
  await delay();
  let list = [...artifacts];
  if (keyword)    list = list.filter(a => a.titleZh.includes(keyword) || a.title.toLowerCase().includes(keyword.toLowerCase()));
  if (dynastyId)  list = list.filter(a => a.dynastyId  === Number(dynastyId));
  if (typeId)     list = list.filter(a => a.typeId     === Number(typeId));
  if (museumId)   list = list.filter(a => a.museumId   === Number(museumId));
  if (materialId) list = list.filter(a => a.materialId === Number(materialId));
  if (sortBy === 'name')    list.sort((a,b) => a.titleZh.localeCompare(b.titleZh));
  if (sortBy === 'dynasty') list.sort((a,b) => a.dynastyId - b.dynastyId);
  if (sortBy === 'date')    list.sort((a,b) => b.crawlDate?.localeCompare(a.crawlDate));
  return ok(paginate(list, page, pageSize));
}

/** GET /api/artifacts/:id - 文物详情 */
export async function getArtifactById(id) {
  await delay();
  const item = artifacts.find(a => a.id === Number(id));
  if (!item) return { code: 404, message: '文物不存在', data: null };
  return ok(item);
}

/** GET /api/artifacts/search - 关键词搜索 */
export async function searchArtifacts({ keyword, page = 1, pageSize = 20 } = {}) {
  await delay();
  const list = artifacts.filter(a =>
    a.titleZh.includes(keyword) ||
    a.title.toLowerCase().includes(keyword.toLowerCase()) ||
    a.descriptionZh?.includes(keyword) ||
    a.dynastyName?.includes(keyword) ||
    a.typeName?.includes(keyword)
  );
  return ok(paginate(list, page, pageSize));
}

// ========================
// 2. 博物馆相关接口
// ========================

/** GET /api/museums - 博物馆列表 */
export async function getMuseums({ page = 1, pageSize = 20, keyword, country } = {}) {
  await delay();
  let list = [...museums];
  if (keyword) list = list.filter(m => m.nameZh.includes(keyword) || m.name.toLowerCase().includes(keyword.toLowerCase()));
  if (country) list = list.filter(m => m.country === country);
  return ok(paginate(list, page, pageSize));
}

/** GET /api/museums/:id - 博物馆详情 */
export async function getMuseumById(id) {
  await delay();
  const item = museums.find(m => m.id === Number(id));
  if (!item) return { code: 404, message: '博物馆不存在', data: null };
  return ok(item);
}

// ========================
// 3. 字典数据接口
// ========================

/** GET /api/dynasties */
export async function getDynasties() {
  await delay(100);
  return ok(dynasties);
}

/** GET /api/types */
export async function getArtifactTypes() {
  await delay(100);
  return ok(artifactTypes);
}

/** GET /api/materials */
export async function getMaterials() {
  await delay(100);
  return ok(materials);
}

/** GET /api/artists */
export async function getArtists({ keyword } = {}) {
  await delay(100);
  let list = [...artists];
  if (keyword) list = list.filter(a => a.nameZh.includes(keyword) || a.name.toLowerCase().includes(keyword.toLowerCase()));
  return ok(list);
}

// ========================
// 4. 用户与认证接口
// ========================

let currentUser = null;

/** POST /api/auth/register */
export async function register({ username, password, nickname, email, phone, avatar }) {
  await delay(500)
  const users = getUsers()
  if (users.find(u => u.username === username)) {
    return { code: 400, message: '用户名已存在', data: null }
  }
  const newUser = {
    id: Date.now(),
    username,
    password,
    nickname: nickname || username,
    email: email || '',
    phone: phone || '',
    avatar: avatar || '',
    token: 'mock-token-' + Date.now(),
  }
  users.push(newUser)
  saveUsers(users)
  return ok({ id: newUser.id, username, nickname: newUser.nickname, email: newUser.email, phone: newUser.phone, avatar: newUser.avatar, token: newUser.token })
}

/** POST /api/auth/login */
export async function login({ username, password }) {
  await delay(500)
  const users = getUsers()
  const user = users.find(u => u.username === username)
  if (!user) return { code: 401, message: '用户名不存在', data: null }
  if (user.password !== password) return { code: 401, message: '密码错误', data: null }
  return ok({ token: user.token, userId: user.id, username: user.username, nickname: user.nickname, email: user.email, phone: user.phone, avatar: user.avatar })
}

/** GET /api/auth/profile */
export async function getProfile() {
  await delay(200);
  if (!currentUser) return { code: 401, message: '未登录', data: null };
  return ok(currentUser);
}

// ========================
// 5. 评论接口
// ========================

/** GET /api/comments */
export async function getComments({ artifactId, page = 1, pageSize = 20 } = {}) {
  await delay();
  let list = comments.filter(c => c.auditStatus === 'approved');
  if (artifactId) list = list.filter(c => c.artifactId === Number(artifactId));
  return ok(paginate(list, page, pageSize));
}

/** POST /api/comments */
export async function postComment({ userId, artifactId, content }) {
  await delay(400);
  const newComment = {
    id: comments.length + 1,
    artifactId: Number(artifactId),
    userId,
    nickname: currentUser?.nickname || '访客',
    content,
    auditStatus: 'pending',
    createdAt: new Date().toLocaleString('zh-CN'),
  };
  comments.push(newComment);
  return ok({ id: newComment.id });
}

// ========================
// 6. 知识问答接口
// ========================

/** POST /api/qa/ask */
export async function askQuestion({ question, userId }) {
  await delay(800); // 模拟 AI 思考时间
  // 简单关键词匹配，生成模拟回答
  let answer = '';
  let questionType = 'attribute';
  let relatedArtifactId = null;

  if (question.includes('梅瓶') || question.includes('青花')) {
    answer = '青花云龙纹梅瓶目前收藏于英国伦敦的大英博物馆，为明代永乐年间御窑出品，是明代青花瓷的代表作之一。馆藏编号：PDF.A.1963.10。';
    questionType = 'relation'; relatedArtifactId = 1;
  } else if (question.includes('汝窑')) {
    answer = '汝窑为宋代五大名窑之首，以天青色釉和细碎开片著称。传世品极为稀少，全球存世已知不足百件。维多利亚和阿尔伯特博物馆藏有一件汝窑天青釉洗，品相极佳。';
    questionType = 'attribute'; relatedArtifactId = 6;
  } else if (question.includes('大英博物馆') || question.includes('多少')) {
    answer = '根据现有数据，大英博物馆共收藏中国文物约 23,000 件，涵盖从新石器时代到近现代的各类文物，包括青铜器、陶瓷、书画、玉器等，是海外收藏中国文物最多的博物馆之一。';
    questionType = 'statistic';
  } else if (question.includes('唐代') || question.includes('唐朝')) {
    answer = '唐代（618-907年）是中国历史上的鼎盛时期。本平台收录的唐代代表性文物有：唐三彩马（大英博物馆）。唐代文物以三彩器最为著名，三彩以黄、绿、白为主色，工艺精湛。';
    questionType = 'relation'; relatedArtifactId = 5;
  } else if (question.includes('清明上河图') || question.includes('张择端')) {
    answer = '《清明上河图》是北宋画家张择端所作，描绘了北宋都城汴京（今开封）清明节前后的城市繁华景象，是中国十大传世名画之一。大都会艺术博物馆藏有一件明代摹本。';
    questionType = 'relation'; relatedArtifactId = 7;
  } else {
    answer = '根据当前知识图谱数据，未找到与该问题直接对应的精确信息。您可以尝试搜索文物名称、朝代或博物馆，或换一种方式提问。如需帮助，可浏览"热门问题"查看常见问答。';
    questionType = 'attribute';
  }

  const record = { id: qaHistory.length + 1, question, answer, questionType, relatedArtifactId, createdAt: new Date().toLocaleString('zh-CN') };
  qaHistory.unshift(record);

  return ok({
    question,
    answer,
    questionType,
    relatedArtifactId,
    sources: relatedArtifactId
      ? [{ type: 'artifact', id: relatedArtifactId, name: artifacts.find(a => a.id === relatedArtifactId)?.titleZh }]
      : [],
  });
}

/** GET /api/qa/history */
export async function getQaHistory({ userId, page = 1, pageSize = 20 } = {}) {
  await delay();
  return ok(paginate(qaHistory, page, pageSize));
}

/** GET /api/qa/hot */
export async function getHotQuestions({ limit = 8 } = {}) {
  await delay(100);
  return ok(hotQuestions.slice(0, limit));
}

// ========================
// 7. 知识图谱接口
// ========================

/** GET /api/graph/artifact/:id */
export async function getArtifactGraph(id) {
  await delay();
  const artifactNodeId = `a${id}`;
  const relatedLinks = graphData.links.filter(l => l.source === artifactNodeId || l.target === artifactNodeId);
  const relatedNodeIds = new Set([artifactNodeId]);
  relatedLinks.forEach(l => { relatedNodeIds.add(l.source); relatedNodeIds.add(l.target); });
  const nodes = graphData.nodes.filter(n => relatedNodeIds.has(n.id));
  return ok({ nodes, links: relatedLinks });
}

/** GET /api/graph/search */
export async function searchGraph({ keyword } = {}) {
  await delay();
  const nodes = graphData.nodes.filter(n => n.name.includes(keyword));
  const nodeIds = new Set(nodes.map(n => n.id));
  const links = graphData.links.filter(l => nodeIds.has(l.source) && nodeIds.has(l.target));
  return ok({ nodes, links });
}

/** GET /api/graph/museum/:id （全量图谱，用于图谱展示页） */
export async function getFullGraph() {
  await delay();
  return ok(graphData);
}

// ========================
// 8. 统计看板数据（非标准接口，前端直接调）
// ========================
export async function getStatistics() {
  await delay(200);
  return ok(statistics);
}
