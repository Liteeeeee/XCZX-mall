<!-- 个人中心：支持装修 -->
<template>
  <s-layout
    title="我的"
    tabbar="/pages/index/user"
    navbar="custom"
    :bgStyle="template.page"
    :navbarStyle="template.navigationBar"
    onShareAppMessage
  >
    <!-- 调试层：只有在没有渲染列表时显示 -->
    <view
      v-if="renderList.length === 0"
      style="
        padding: 200rpx 40rpx;
        text-align: center;
        background: #fff;
        border: 2px dashed #ccc;
        margin: 20rpx;
      "
    >
      <view style="color: #ff4d4f; font-size: 32rpx; font-weight: bold; margin-bottom: 20rpx"
        >[DEBUG] 装修数据未就绪</view
      >
      <view
        style="
          color: #999;
          font-size: 24rpx;
          margin-bottom: 20rpx;
          white-space: pre-wrap;
          text-align: left;
        "
      >
        Template: {{ template ? '已加载' : '未加载' }} Components:
        {{ template?.components?.length || 0 }} Data: {{ template?.data?.length || 0 }} Full
        Template JSON: {{ JSON.stringify(template || {}).substring(0, 200) }}...
      </view>
      <button
        style="width: 200rpx; height: 60rpx; line-height: 60rpx; font-size: 24rpx"
        @tap="sheep.$router.go('/pages/index/index')"
        >刷新首页</button
      >
    </view>

    <!-- 上半部分：用户卡片 (UserCardPro) -->
    <view
      class="user-top-bg"
      :style="[
        {
          background: `url(${sheep.$url.static(
            '/static/user/userBg.webp',
          )}) no-repeat top center / 100% auto`,
        },
      ]"
    >
      <view v-for="(item, index) in userCardList" :key="'top-' + index">
        <s-block :styles="item.property.style || {}">
          <s-block-item :type="item.id" :data="item.property" :styles="item.property.style || {}" />
        </s-block>
      </view>
    </view>

    <!-- 下半部分：大盒子包裹订单和信息 (UserOrder & UserInfo) -->
    <view
      class="user-bottom-content"
      :style="{ 'margin-top': marginTop }"
      v-if="orderCardList.length > 0 || userInfoList.length > 0"
    >
      <view v-for="(item, index) in orderCardList" :key="'order-' + index">
        <s-block-item :type="item.id" :data="item.property" :styles="item.property.style || {}" />
      </view>
      <view v-for="(item, index) in userInfoList" :key="'info-' + index">
        <s-block-item :type="item.id" :data="item.property" :styles="item.property.style || {}" />
      </view>
      <view class="partner-service" @tap="onPartnerTap">
        <view class="partner-service-grid">
          <view class="partner-service-item">
            <view class="partner-icon-box ss-flex ss-row-center sss-col-center">
              <image
                class="partner-icon"
                :src="sheep.$url.cdn('/mp/static/myPageIcon/平台合伙人@2x.png')"
                mode="aspectFit"
              />
            </view>
            <view class="partner-title">商家</view>
          </view>
          <!-- #ifdef APP-PLUS || MP-WEIXIN -->
          <!-- <view class="partner-service-item" @tap.stop="onRingTap">
            <view class="partner-icon-box ss-flex ss-row-center ss-col-center">
              <text class="partner-icon-name _icon-scan"></text>
            </view>
            <view class="partner-title">智能戒指</view>
          </view> -->
          <!-- #endif -->
        </view>
      </view>
    </view>

    <!-- 渲染其他未被包裹的组件 -->
    <view v-for="(item, index) in otherList" :key="'other-' + index">
      <s-block :styles="item.property.style || {}">
        <s-block-item :type="item.id" :data="item.property" :styles="item.property.style || {}" />
      </s-block>
    </view>

    <!-- 积分商城入口按钮 -->
    <!-- <view class="point-mall-btn" @tap="sheep.$router.go('/pages/activity/point/list')">
      <text class="btn-text">前往积分商城</text>
      <text class="_icon-forward"></text>
    </view> -->
  </s-layout>
</template>

<script setup>
  import { computed } from 'vue';
  import { onShow, onPageScroll, onPullDownRefresh } from '@dcloudio/uni-app';
  import sheep from '@/sheep';
  import { SHOW_MEMBER_ENTRY } from '@/sheep/helper/const';

  // 隐藏原生tabBar
  uni.hideTabBar({
    fail: () => {},
  });
  // 获取个人中心模板
  const template = computed(() => {
    return sheep.$store('app').template.user || {};
  });

  // 渲染列表：兼容 components 和 data 字段
  const renderList = computed(() => {
    const list = template.value?.components || template.value?.data || [];
    return list;
  });

  // 用户卡片组件 (上半部分)
  const userCardList = computed(() => renderList.value.filter((item) => item.id === 'UserCardPro'));

  // 订单和信息组件 (下半部分包裹内容)
  const orderCardList = computed(() => renderList.value.filter((item) => item.id === 'UserOrder'));
  // 我的服务内的固定入口：会员
  const MEMBER_ENTRY = {
    name: '我的会员',
    url: '/pages/index/member',
    icon: '/mp/static/myPageIcon/我的会员.png',
  };
  // 我的服务内的固定入口：意见反馈
  const FEEDBACK_ENTRY = {
    name: '意见反馈',
    url: '/pages/user/feedback/create',
    icon: '/mp/static/myPageIcon/意见反馈@2x.png',
  };
  const userInfoList = computed(() => {
    const list = renderList.value.filter((item) => item.id === 'UserInfo');
    return list.map((item) => {
      const prop = item?.property || {};
      if (prop?.title !== '我的服务') return item;
      const items = Array.isArray(prop.items) ? prop.items : [];
      // 商家已在外部单独渲染，会员入口由本页固定置顶
      const rest = items.filter(
        (v) => v?.name !== '商家' && v?.name !== '我的会员' && v?.name !== '意见反馈',
      );
      const merged = SHOW_MEMBER_ENTRY ? [MEMBER_ENTRY, ...rest] : [...rest];
      merged.push(FEEDBACK_ENTRY);
      return {
        ...item,
        property: {
          ...prop,
          items: merged,
        },
      };
    });
  });

  // 其他组件
  const otherList = computed(() =>
    renderList.value.filter((item) => !['UserCardPro', 'UserOrder', 'UserInfo'].includes(item.id)),
  );

  // 计算 margin-top
  const marginTop = computed(() => {
    const user = sheep.$store('user');
    const isLogin = user.isLogin;
    const userInfo = user.userInfo;
    // 判断是否为VIP：已登录 且 levelName存在 且 不等于'普通会员'
    const isVip = !isLogin || (userInfo && userInfo.levelName && userInfo.levelName === '普通会员');

    // 根据你的需求，默认是 -139rpx，VIP 是 -169rpx (即 -139 - 30)
    const value = isVip ? '-100rpx' : '-139rpx';
    return value;
  });

  onShow(() => {
    sheep.$store('user').updateUserData();
  });

  onPullDownRefresh(() => {
    sheep.$store('user').updateUserData();
    setTimeout(function () {
      uni.stopPullDownRefresh();
    }, 800);
  });

  onPageScroll(() => {});

  function onPartnerTap() {
    sheep.$router.go('/pages/commission/apply');
  }

  function onRingTap() {
    sheep.$router.go('/pages/ring/index');
  }
</script>

<style lang="scss" scoped>
  .user-top-bg {
    width: 100%;
  }

  .user-bottom-content {
    width: 100%;
    min-height: calc(100vh - 480rpx);
    padding: 80rpx 30rpx 20rpx;
    // margin-top: -139rpx; // 向上移动以覆盖在卡片下方，现已通过js动态计算
    position: relative;
    z-index: 1;
    box-sizing: border-box;
    background: radial-gradient(
      circle at 50% -4450rpx,
      transparent 4485rpx,
      rgba(248, 249, 243, 0.5) 4486rpx,
      /* 增加 1rpx 的半透明过渡缓冲区 */ rgba(248, 249, 243, 1) 4487rpx /* 平滑过渡到实色 */
    );
  }

  .partner-service {
    margin-top: 40rpx;
    background: #fffffa;
    border-radius: 22rpx;
    overflow: hidden;
  }

  .partner-service-grid {
    display: flex;
    flex-wrap: wrap;
    padding: 10rpx 6rpx 0;
  }

  .partner-service-item {
    width: 25%;
    padding: 20rpx 0 24rpx;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: flex-start;
  }

  .partner-icon-box {
    width: 56rpx;
    height: 56rpx;
  }

  .partner-icon {
    width: 56rpx;
    height: 56rpx;
  }

  .partner-icon-name {
    font-size: 44rpx;
    color: #1e3f1c;
  }

  .partner-title {
    font-size: 24rpx;
    color: #333333;
    line-height: 34rpx;
    margin-top: 20rpx;
    text-align: center;
  }

  .point-mall-btn {
    display: flex;
    align-items: center;
    justify-content: space-between;
    margin: 0 30rpx 40rpx;
    padding: 30rpx;
    background: #fff;
    border-radius: 20rpx;
    box-shadow: 0 4rpx 10rpx rgba(0, 0, 0, 0.05);

    .btn-text {
      font-size: 30rpx;
      color: #333;
      font-weight: bold;
    }

    ._icon-forward {
      font-size: 24rpx;
      color: #999;
    }
  }
</style>
