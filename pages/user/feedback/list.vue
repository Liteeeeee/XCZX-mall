<!-- 意见反馈：历史记录 -->
<template>
  <s-layout navbar="clear" :bgStyle="bgStyle">
    <!-- 头部：叠加在背景切图上 -->
    <view class="fb-header">
      <su-status-bar />
      <view class="fb-navbar" :style="{ height: navBarHeight }">
        <view class="fb-back ss-flex ss-col-center ss-row-center" @tap="onBack">
          <text class="sicon-back"></text>
        </view>
        <text class="fb-navbar-title">历史记录</text>
      </view>
      <view class="fb-page-title">我的反馈</view>
      <view class="fb-page-sub">查看反馈进度与处理结果</view>
    </view>

    <view class="fb-list">
      <view
        v-for="item in state.pagination.list"
        :key="item.id"
        class="fb-card"
        @tap="goDetail(item.id)"
      >
        <view class="card-head">
          <text class="card-type">{{ item.typeName }}</text>
          <view class="status-pill" :class="item.processed ? 'processed' : 'pending'">
            <text class="dot"></text>
            <text>{{ item.processed ? '已回复' : '处理中' }}</text>
          </view>
        </view>
        <view class="card-content">{{ item.content }}</view>
        <view class="card-foot">
          <text class="card-time">{{ formatTime(item.createTime) }}</text>
          <text class="card-arrow _icon-forward"></text>
        </view>
      </view>

      <view v-if="state.loadStatus === 'noMore' && state.pagination.list.length" class="list-footer">
        <view class="line"></view>
        <text>没有更多记录了</text>
        <view class="line"></view>
      </view>
      <view v-if="state.loadStatus === 'noMore' && !state.pagination.list.length" class="list-empty">
        暂无反馈记录
      </view>
    </view>
  </s-layout>
</template>

<script setup>
  import sheep from '@/sheep';
  import { reactive } from 'vue';
  import { onLoad, onReachBottom } from '@dcloudio/uni-app';
  import { concat } from 'lodash-es';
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
    pagination: {
      list: [],
      total: 0,
      pageNo: 1,
      pageSize: 10,
    },
    loadStatus: '',
  });

  const formatTime = (time) => (time ? String(time).slice(0, 16) : '');

  async function getData() {
    state.loadStatus = 'loading';
    const { code, data } = await FeedbackApi.getFeedbackPage({
      pageNo: state.pagination.pageNo,
      pageSize: state.pagination.pageSize,
    });
    if (code !== 0) {
      state.loadStatus = 'more';
      return;
    }
    state.pagination.list = concat(state.pagination.list, data.list);
    state.pagination.total = data.total;
    state.loadStatus = state.pagination.list.length < state.pagination.total ? 'more' : 'noMore';
  }

  function loadMore() {
    if (state.loadStatus === 'noMore') return;
    state.pagination.pageNo++;
    getData();
  }

  const goDetail = (id) => {
    sheep.$router.go('/pages/user/feedback/detail', { id });
  };

  onReachBottom(() => {
    loadMore();
  });

  onLoad(() => {
    getData();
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

  .fb-list {
    padding: 36rpx 32rpx 60rpx;
  }

  .fb-card {
    background: #fff;
    border-radius: 22rpx;
    padding: 32rpx;
    margin-bottom: 24rpx;

    &:active {
      opacity: 0.95;
    }

    .card-head {
      display: flex;
      align-items: center;
      justify-content: space-between;

      .card-type {
        font-size: 32rpx;
        font-weight: bold;
        color: #20321f;
      }
    }

    .card-content {
      margin-top: 18rpx;
      font-size: 28rpx;
      color: #394c3b;
      line-height: 40rpx;
      display: -webkit-box;
      -webkit-box-orient: vertical;
      -webkit-line-clamp: 2;
      overflow: hidden;
    }

    .card-foot {
      margin-top: 18rpx;
      display: flex;
      align-items: center;
      justify-content: space-between;

      .card-time {
        font-size: 24rpx;
        color: #5b695b;
      }

      .card-arrow {
        font-size: 24rpx;
        color: #5b695b;
      }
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

  .list-footer {
    display: flex;
    align-items: center;
    justify-content: center;
    padding: 40rpx 0;
    font-size: 24rpx;
    color: #5b695b;

    .line {
      width: 48rpx;
      height: 2rpx;
      background: #c9d0c6;
      margin: 0 16rpx;
    }
  }

  .list-empty {
    text-align: center;
    font-size: 28rpx;
    color: #5b695b;
    padding: 160rpx 0;
  }
</style>
