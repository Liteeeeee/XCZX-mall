<!-- 意见反馈：提交 -->
<template>
  <s-layout navbar="clear" :bgStyle="bgStyle">
    <!-- 头部：叠加在背景切图上 -->
    <view class="fb-header">
      <su-status-bar />
      <view class="fb-navbar" :style="{ height: navBarHeight }">
        <view class="fb-back ss-flex ss-col-center ss-row-center" @tap="onBack">
          <text class="sicon-back"></text>
        </view>
        <text class="fb-navbar-title">意见反馈</text>
      </view>
      <view class="fb-greeting">Hi,给出你的小建议吧~</view>
    </view>

    <view class="fb-body">
      <!-- 选择问题类型 -->
      <view class="fb-card">
        <view class="fb-card-title">选择问题类型<text class="required">*</text></view>
        <view class="type-chips">
          <view
            v-for="item in state.typeList"
            :key="item.code"
            class="type-chip"
            :class="{ active: formData.typeCode === item.code }"
            @tap="formData.typeCode = item.code"
          >
            <text class="chip-text">{{ item.name }}</text>
            <view v-if="formData.typeCode === item.code" class="chip-badge">
              <text class="chip-badge-icon _icon-check"></text>
            </view>
          </view>
        </view>
      </view>

      <!-- 问题描述 -->
      <view class="fb-card">
        <view class="fb-card-title">问题描述<text class="required">*</text></view>
        <view class="desc-box">
          <textarea
            class="desc-textarea"
            v-model="formData.content"
            :maxlength="CONTENT_MAX"
            placeholder="请描述你的问题"
            placeholder-class="desc-placeholder"
            :auto-height="false"
          />
          <view class="desc-counter">（{{ formData.content.length }}/{{ CONTENT_MAX }}）</view>
          <view class="upload-wrap">
            <s-uploader
              v-model:url="formData.picUrls"
              fileMediatype="image"
              limit="9"
              mode="grid"
              :imageStyles="{
                borderRadius: uni.upx2px(12),
                width: uni.upx2px(160),
                height: uni.upx2px(160),
                border: { width: uni.upx2px(2), style: 'dashed', color: '#C9C9C6' },
              }"
            />
          </view>
          <view class="upload-tip">上传问题截图可以让问题快速解决哦！</view>
        </view>
      </view>

      <!-- 联系方式 -->
      <view class="fb-card">
        <view class="fb-card-title">联系方式</view>
        <input
          class="contact-input"
          v-model="formData.contact"
          :maxlength="64"
          placeholder="手机号、QQ、邮箱，以便我们回复您"
          placeholder-class="desc-placeholder"
        />
      </view>

      <button class="submit-btn ss-reset-button" @tap="onSubmit">确定</button>

      <view class="history-link" @tap="goHistory">历史记录</view>
    </view>
  </s-layout>
</template>

<script setup>
  import sheep from '@/sheep';
  import { onLoad } from '@dcloudio/uni-app';
  import { computed, reactive } from 'vue';
  import FeedbackApi from '@/sheep/api/trade/feedback';

  const CONTENT_MAX = 500;

  // 头部背景切图（OSS 路径含中文与空格，需转义后再用于 CSS）
  const HEADER_BG = '/mp/static/意见反馈/Group 78@2x.png';

  // 页面背景：底色 + 头部切图
  const bgStyle = computed(() => ({
    color: '#F3F6F0',
    backgroundImage: encodeURI(HEADER_BG),
  }));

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
    typeList: [], // 反馈类型列表
    submitting: false,
  });

  const formData = reactive({
    typeCode: '',
    content: '',
    contact: '',
    picUrls: [],
  });

  const goHistory = () => {
    sheep.$router.go('/pages/user/feedback/list');
  };

  async function onSubmit() {
    if (!formData.typeCode) {
      sheep.$helper.toast('请选择问题类型');
      return;
    }
    if (!formData.content) {
      sheep.$helper.toast('请描述你的问题');
      return;
    }
    if (state.submitting) return;
    state.submitting = true;
    uni.showLoading({ title: '提交中' });
    try {
      const { code } = await FeedbackApi.createFeedback({
        typeCode: formData.typeCode,
        content: formData.content,
        contact: formData.contact,
        picUrls: formData.picUrls,
      });
      if (code === 0) {
        uni.hideLoading();
        sheep.$helper.toast('提交成功');
        setTimeout(() => {
          sheep.$router.redirect('/pages/user/feedback/list');
        }, 800);
      } else {
        uni.hideLoading();
      }
    } catch (e) {
      uni.hideLoading();
    } finally {
      state.submitting = false;
    }
  }

  onLoad(async () => {
    const { code, data } = await FeedbackApi.getFeedbackTypeList();
    if (code === 0) {
      state.typeList = data || [];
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

  .fb-greeting {
    margin-top: 60rpx;
    padding: 0 44rpx;
    font-size: 32rpx;
    font-weight: 600;
    color: #20321f;
  }

  .fb-body {
    padding: 36rpx 30rpx 60rpx;
  }

  .fb-card {
    background: #fff;
    border-radius: 22rpx;
    padding: 30rpx;
    margin-bottom: 24rpx;

    .fb-card-title {
      font-size: 30rpx;
      font-weight: bold;
      color: #333;

      .required {
        color: #e64340;
        margin-left: 4rpx;
      }
    }
  }

  .type-chips {
    display: flex;
    flex-wrap: wrap;
    margin-top: 28rpx;

    .type-chip {
      position: relative;
      display: flex;
      align-items: center;
      justify-content: center;
      box-sizing: border-box;
      width: 198rpx;
      height: 76rpx;
      margin: 0 18rpx 24rpx 0;
      border: 2rpx solid #80927d;
      border-radius: 16rpx;
      background: #fff;
      font-size: 28rpx;
      color: #20321f;
      overflow: hidden;

      &:nth-child(3n) {
        margin-right: 0;
      }

      &.active {
        border-color: #1e3f1c;
        background: #e4efdc;

        .chip-text {
          font-weight: 600;
        }
      }

      .chip-badge {
        position: absolute;
        right: 0;
        bottom: 0;
        display: flex;
        align-items: center;
        justify-content: center;
        width: 44rpx;
        height: 30rpx;
        background: #1e3f1c;
        border-top-left-radius: 14rpx;

        .chip-badge-icon {
          font-size: 22rpx;
          line-height: 1;
          color: #fff;
        }
      }
    }
  }

  .desc-box {
    margin-top: 24rpx;
    background: #f9faf7;
    border-radius: 16rpx;
    padding: 24rpx;

    .desc-textarea {
      width: 100%;
      height: 200rpx;
      font-size: 28rpx;
      color: #333;
      line-height: 40rpx;
    }

    .desc-placeholder {
      color: #b3b3b0;
      font-size: 28rpx;
    }

    .desc-counter {
      text-align: right;
      font-size: 24rpx;
      color: #b3b3b0;
      margin-top: 10rpx;
    }
  }

  .upload-wrap {
    margin-top: 10rpx;
  }

  .upload-tip {
    font-size: 24rpx;
    color: #b3b3b0;
    margin-top: 16rpx;
  }

  .contact-input {
    margin-top: 24rpx;
    height: 88rpx;
    background: #f9faf7;
    border-radius: 16rpx;
    padding: 0 24rpx;
    font-size: 28rpx;
    color: #333;
  }

  .submit-btn {
    width: 100%;
    height: 88rpx;
    line-height: 88rpx;
    margin-top: 20rpx;
    background: #1e3f1c;
    border-radius: 44rpx;
    color: #fff;
    font-size: 32rpx;
    font-weight: 500;

    &:active {
      opacity: 0.9;
    }
  }

  .history-link {
    text-align: center;
    margin-top: 32rpx;
    font-size: 28rpx;
    color: #1e3f1c;
  }
</style>
