<!-- 意见反馈：反馈详情 -->
<template>
  <s-layout navbar="clear" :bgStyle="bgStyle">
    <!-- 头部：叠加在背景切图上 -->
    <view class="fb-header">
      <su-status-bar />
      <view class="fb-navbar" :style="{ height: navBarHeight }">
        <view class="fb-back ss-flex ss-col-center ss-row-center" @tap="onBack">
          <text class="sicon-back"></text>
        </view>
        <text class="fb-navbar-title">反馈详情</text>
      </view>
      <view class="fb-page-title">{{ state.feedback.typeName }}</view>
      <view class="fb-page-sub">提交于 {{ formatTime(state.feedback.createTime) }}</view>
    </view>

    <view class="fb-detail" v-if="state.feedback.id">
      <!-- 反馈内容 -->
      <view class="detail-card">
        <view class="card-head">
          <text class="card-title">反馈内容</text>
          <view class="status-pill" :class="state.feedback.processed ? 'processed' : 'pending'">
            <text class="dot"></text>
            <text>{{ state.feedback.processed ? '已回复' : '处理中' }}</text>
          </view>
        </view>
        <view class="detail-content">{{ state.feedback.content }}</view>

        <view v-if="picUrls.length" class="detail-attach">
          <view class="attach-title">附件图片（{{ picUrls.length }}）</view>
          <view class="attach-list">
            <image
              v-for="(url, index) in picUrls"
              :key="index"
              class="attach-img"
              :src="sheep.$url.cdn(url)"
              mode="aspectFill"
              @tap="previewImage(index)"
            />
          </view>
        </view>
      </view>

      <!-- 客服回复 -->
      <view class="detail-card" v-if="state.feedback.processed">
        <view class="card-head">
          <text class="card-title">客服回复</text>
          <text class="reply-time">{{ formatTime(state.feedback.processTime) }}</text>
        </view>
        <view class="reply-box">{{ state.feedback.processResult }}</view>
      </view>
    </view>
  </s-layout>
</template>

<script setup>
  import sheep from '@/sheep';
  import { reactive, computed } from 'vue';
  import { onLoad } from '@dcloudio/uni-app';
  import FeedbackApi from '@/sheep/api/trade/feedback';

  // 头部背景切图（OSS 路径含中文与空格，需转义后再用于 CSS）
  const HEADER_BG = '/mp/static/意见反馈/Group 78@2x.png';

  // 页面背景：底色 + 头部切图
  const bgStyle = {
    color: '#F3F6F0',
    backgroundImage: encodeURI(HEADER_BG),
  };

  // 导航栏高度（不含状态栏）
  const navBarHeight = sheep.$platform.navbar - sheep.$platform.device.statusBarHeight + 'px';

  const onBack = () => {
    if (sheep.$router.hasHistory()) {
      sheep.$router.back();
    } else {
      sheep.$router.go('/pages/index/index');
    }
  };

  const state = reactive({
    feedback: {},
  });

  const picUrls = computed(() =>
    Array.isArray(state.feedback.picUrls) ? state.feedback.picUrls : [],
  );

  const formatTime = (time) => (time ? String(time).slice(0, 16) : '');

  const previewImage = (index) => {
    uni.previewImage({
      urls: picUrls.value.map((url) => sheep.$url.cdn(url)),
      current: index,
    });
  };

  onLoad(async (options) => {
    if (!options.id) {
      sheep.$helper.toast('缺少反馈信息');
      return;
    }
    const { code, data } = await FeedbackApi.getFeedback(options.id);
    if (code === 0) {
      state.feedback = data || {};
    }
  });
</script>

<style lang="scss" scoped>
  .fb-header {
    position: relative;
  }

  .fb-navbar {
    position: relative;
    display: flex;
    align-items: center;
    padding-left: 20rpx;

    .fb-back {
      width: 60rpx;
      height: 100%;

      .sicon-back {
        font-size: 40rpx;
        color: #20321f;
      }
    }

    .fb-navbar-title {
      position: absolute;
      left: 50%;
      transform: translateX(-50%);
      font-size: 36rpx;
      font-weight: 600;
      color: #20321f;
    }
  }

  .fb-page-title {
    margin-top: 28rpx;
    padding: 0 42rpx;
    font-size: 48rpx;
    font-weight: 600;
    color: #20321f;
  }

  .fb-page-sub {
    margin-top: 14rpx;
    padding: 0 42rpx;
    font-size: 28rpx;
    color: #394c3b;
  }

  .fb-detail {
    padding: 36rpx 32rpx 60rpx;
  }

  .detail-card {
    background: #fff;
    border-radius: 22rpx;
    padding: 32rpx;
    margin-bottom: 24rpx;

    .card-head {
      display: flex;
      align-items: center;
      justify-content: space-between;

      .card-title {
        font-size: 32rpx;
        font-weight: bold;
        color: #20321f;
      }

      .reply-time {
        font-size: 24rpx;
        color: #5b695b;
      }
    }

    .detail-content {
      margin-top: 24rpx;
      font-size: 30rpx;
      color: #394c3b;
      line-height: 48rpx;
      white-space: pre-wrap;
      word-break: break-all;
    }

    .detail-attach {
      margin-top: 30rpx;

      .attach-title {
        font-size: 26rpx;
        color: #5b695b;
        margin-bottom: 16rpx;
      }

      .attach-list {
        display: flex;
        flex-wrap: wrap;

        .attach-img {
          width: 176rpx;
          height: 176rpx;
          border-radius: 12rpx;
          margin: 0 16rpx 16rpx 0;
        }
      }
    }

    .reply-box {
      margin-top: 28rpx;
      padding: 26rpx 28rpx;
      background: #eef4eb;
      border-radius: 16rpx;
      font-size: 30rpx;
      color: #394c3b;
      line-height: 48rpx;
      white-space: pre-wrap;
      word-break: break-all;
    }
  }

  .status-pill {
    display: flex;
    align-items: center;
    height: 44rpx;
    padding: 0 16rpx;
    border-radius: 22rpx;
    font-size: 24rpx;

    .dot {
      width: 10rpx;
      height: 10rpx;
      border-radius: 50%;
      margin-right: 8rpx;
    }

    &.pending {
      background: #fbf0d7;
      color: #76521a;
      .dot {
        background: #76521a;
      }
    }

    &.processed {
      background: #e4f0ee;
      color: #245851;
      .dot {
        background: #245851;
      }
    }
  }
</style>
