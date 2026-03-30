<template>
  <div class="personal-recommend-page page-container">
    <div class="page-header">
      <h2>个性化商品推荐</h2>
      <div class="header-actions">
        <el-input
          v-model="userId"
          placeholder="输入用户ID（留空获取热门）"
          style="width: 240px"
          clearable
        />
        <el-input
          v-model="category"
          placeholder="偏好类目（可选）"
          style="width: 180px"
          clearable
        />
        <el-input-number
          v-model="topK"
          :min="5"
          :max="20"
          placeholder="推荐数量"
          style="width: 120px"
        />
        <el-button type="primary" :loading="recommendLoading" @click="handleSearch">
          获取推荐
        </el-button>
      </div>
    </div>

    <!-- 推荐商品列表 -->
    <div class="recommend-grid">
      <div v-for="(item, idx) in recommendList" :key="`${item.itemId}-${idx}`" class="recommend-card">
        <div class="card-image">
          <img v-if="item.image" :src="item.image" :alt="item.title" @error="handleImgError" />
          <div v-else class="img-placeholder">
            <el-icon><Goods /></el-icon>
          </div>
        </div>
        <div class="card-info">
          <h4 class="card-title" :title="item.title">{{ item.title }}</h4>
          <div class="card-tags">
            <el-tag v-if="item.category" size="small" type="info">{{ item.category }}</el-tag>
            <el-tag v-if="item.matchType" size="small" :type="item.matchType === 'personal' ? 'warning' : 'info'">
              {{ item.matchType === 'personal' ? '个性化' : '热门' }}
            </el-tag>
          </div>
          <div class="card-meta">
            <span v-if="item.price" class="price">¥{{ item.price }}</span>
            <span v-if="item.similarity" class="similarity">相似度 {{ item.similarity }}%</span>
          </div>
        </div>
      </div>
    </div>

    <!-- 空状态 -->
    <div v-if="!recommendLoading && recommendList.length === 0" class="empty-state">
      <el-empty :description="userId ? '暂无个性化推荐结果' : '请输入用户ID获取推荐'" />
    </div>
  </div>
</template>

<script setup>
import { computed, onMounted, ref } from "vue";
import { usePersonalRecommend } from "../hooks/useUserBehavior";
import { defineRouteMeta } from "@kesplus/kesplus";

defineOptions({ name: "PersonalRecommendPage" });
defineRouteMeta({ name: "personalRecommend", title: "商品推荐", icon: "Goods" });

const userId = ref("");
const category = ref("");
const topK = ref(10);

const { data: recommendData, loading: recommendLoading, run: refreshRecommend } = usePersonalRecommend();

const recommendList = computed(() => {
  if (!recommendData.value) return [];
  const v = recommendData.value;
  let raw = [];
  if (Array.isArray(v)) raw = v;
  else {
    raw =
      v.recommendations ||
      v.products ||
      v.items ||
      v.list ||
      (v.data && Array.isArray(v.data) ? v.data : []) ||
      [];
  }
  return raw.map((item) => ({
    ...item,
    image: item.image ?? item.pict_url,
    category: item.category ?? item.category_name,
    matchType: item.matchType ?? item.source ?? (userId.value ? "personal" : "hot"),
  }));
});

const handleImgError = (e) => {
  e.target.style.display = "none";
};

const handleSearch = () => {
  const params = { topK: topK.value };
  if (userId.value) params.userId = userId.value;
  if (category.value) params.category = category.value;
  refreshRecommend(params);
};

onMounted(() => {
  refreshRecommend({ topK: topK.value });
});
</script>

<style scoped>
.personal-recommend-page { padding: 20px; }
.page-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 24px; flex-wrap: wrap; gap: 12px; }
.page-header h2 { margin: 0; color: #5c3d00; }
.header-actions { display: flex; gap: 12px; flex-wrap: wrap; }
.recommend-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(200px, 1fr)); gap: 16px; }
.recommend-card { background: #fffaf0; border: 1px solid #ecd9a1; border-radius: 12px; overflow: hidden; transition: transform 0.2s, box-shadow 0.2s; cursor: pointer; }
.recommend-card:hover { transform: translateY(-2px); box-shadow: 0 4px 16px rgba(243, 184, 51, 0.2); }
.card-image { width: 100%; height: 160px; overflow: hidden; background: #f5f0e6; display: flex; align-items: center; justify-content: center; }
.card-image img { width: 100%; height: 100%; object-fit: cover; }
.img-placeholder { color: #d4b87a; font-size: 40px; }
.card-info { padding: 12px; }
.card-title { font-size: 13px; color: #5c3d00; margin: 0 0 8px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; font-weight: bold; }
.card-tags { display: flex; gap: 6px; flex-wrap: wrap; margin-bottom: 8px; }
.card-meta { display: flex; justify-content: space-between; align-items: center; }
.price { font-size: 16px; font-weight: bold; color: #f3b833; }
.similarity { font-size: 11px; color: #8b6f34; }
.empty-state { padding: 60px; }
</style>
