<!-- 微信授权信息 mpAuthorization  -->
<template>
  <view>
    <!-- 标题栏 -->
    <view class="head-box ss-m-b-60 ss-flex-col">
      <view class="ss-flex ss-m-b-20">
        <view class="head-title ss-m-r-40 head-title-animation">授权信息</view>
      </view>
      <view class="head-subtitle">为了更好的用户体验，请授权获取您的头像与昵称</view>
    </view>

    <!-- 表单项 -->
    <uni-forms
      ref="accountLoginRef"
      v-model="state.model"
      :rules="state.rules"
      validateTrigger="bind"
      labelWidth="140"
      labelAlign="center"
    >
      <!-- 获取头像昵称：https://developers.weixin.qq.com/miniprogram/dev/framework/open-ability/userProfile.html -->
      <uni-forms-item name="avatar" label="头像">
        <button
          class="ss-reset-button avatar-btn"
          open-type="chooseAvatar"
          @chooseavatar="onChooseAvatar"
        >
          <image
            v-if="state.model.avatar"
            class="avatar-img"
            :src="sheep.$url.avatar(state.model.avatar)"
            mode="aspectFill"
          />
          <view v-else class="avatar-img avatar-img-empty">
            <text class="cicon-camera-add" />
          </view>
          <text class="cicon-forward" />
        </button>
      </uni-forms-item>
      <uni-forms-item name="nickname" label="昵称">
        <uni-easyinput
          type="nickname"
          placeholder="请输入昵称"
          v-model="state.model.nickname"
          :inputBorder="false"
        />
      </uni-forms-item>
      <view class="foot-box">
        <button class="ss-reset-button authorization-btn" @tap="onConfirm"> 确认授权 </button>
      </view>
    </uni-forms>
  </view>
</template>

<script setup>
  import { ref, reactive } from 'vue';
  import sheep from '@/sheep';
  import { closeAuthModal } from '@/sheep/hooks/useModal';
  import FileApi from '@/sheep/api/infra/file';
  import UserApi from '@/sheep/api/member/user';

  const props = defineProps({
    agreeStatus: {
      type: Boolean,
      default: false,
    },
  });

  const accountLoginRef = ref(null);

  // 数据（默认留空，需用户主动授权微信头像与昵称）
  const state = reactive({
    model: {
      nickname: '',
      avatar: '',
    },
    rules: {},
    disabledStyle: {
      color: '#999',
      disableColor: '#fff',
    },
  });

  // 选择头像（来自微信）
  function onChooseAvatar(e) {
    const tempUrl = e.detail.avatarUrl || '';
    uploadAvatar(tempUrl);
  }

  // 选择头像（来自文件系统）
  async function uploadAvatar(tempUrl) {
    if (!tempUrl) {
      return;
    }
    let { data } = await FileApi.uploadFile(tempUrl);
    state.model.avatar = data;
  }

  // 确认授权
  async function onConfirm() {
    const { model } = state;
    const { nickname, avatar } = model;
    if (!nickname) {
      sheep.$helper.toast('请输入昵称');
      return;
    }
    if (!avatar) {
      sheep.$helper.toast('请选择头像');
      return;
    }
    // 发起更新
    const { code } = await UserApi.updateUser({
      avatar: state.model.avatar,
      nickname: state.model.nickname,
    });
    // 更新成功
    if (code === 0) {
      sheep.$helper.toast('授权成功');
      await sheep.$store('user').getInfo();
      closeAuthModal();
    }
  }
</script>

<style lang="scss" scoped>
  @import '../index.scss';

  .foot-box {
    width: 100%;
    display: flex;
    justify-content: center;
  }
  .authorization-btn {
    width: 686rpx;
    height: 80rpx;
    background-color: #1e3f1c;
    border-radius: 40rpx;
    color: #fff;
  }
  .avatar-img {
    width: 72rpx;
    height: 72rpx;
    border-radius: 36rpx;
  }
  .avatar-img-empty {
    display: flex;
    align-items: center;
    justify-content: center;
    background-color: #f5f6f7;
    color: #c0c4cc;
    font-size: 36rpx;
  }
  .cicon-forward {
    font-size: 30rpx;
    color: #595959;
  }
  .avatar-btn {
    width: 100%;
    justify-content: space-between;
  }
</style>
