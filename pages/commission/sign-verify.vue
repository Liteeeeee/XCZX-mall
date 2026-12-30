<!-- 签约认证：展示认领码，长按/保存到相册后微信扫码 -->
<template>
  <s-layout navbar="clear" :bgStyle="{ color: 'rgba(248, 249, 243, 1.0)' }">
    <view class="page">
      <view class="fixed-header">
        <su-status-bar />
        <view
          class="nav-bar-container"
          :style="{
            position: 'relative',
            height: navbarHeight - statusBarHeight + 'px',
          }"
        >
          <view
            class="nav-bar-inner flex-row align-center"
            :style="{
              position: 'absolute',
              top: '50%',
              transform: 'translateY(-50%)',
              height: '100%',
              left: '0',
              width: '100%',
            }"
          >
            <uni-icons type="left" size="22" color="rgba(0, 0, 0, 0.9)" @tap="onBack" class="nav-back" />
            <text class="nav-title">签约认证</text>
          </view>
        </view>
      </view>

      <view
        class="content"
        :style="{ minHeight: '100vh', paddingTop: navbarHeight + 'px' }"
      >
        <image class="qr-img" :src="qrUrl" mode="aspectFit" show-menu-by-longpress />
        <text class="tip">长按二维码保存到相册，打开微信「扫一扫」→ 相册，选择该图片完成签约认证</text>
        <button class="ss-reset-button save-btn" @tap="onSaveImage">保存图片到相册</button>
      </view>
    </view>
  </s-layout>
</template>

<script setup>
  import { computed } from 'vue';
  import sheep from '@/sheep';

  const QR_PATH = '/mp/static/认证码.jpg';

  const navbarHeight = computed(() => sheep?.$platform?.navbar || 0);
  const statusBarHeight = computed(() => sheep?.$platform?.device?.statusBarHeight || 0);
  const qrUrl = computed(() => sheep.$url.cdn(QR_PATH));

  function onBack() {
    if (sheep.$router.hasHistory()) {
      sheep.$router.back();
    } else {
      sheep.$router.go('/pages/index/index');
    }
  }

  function onSaveImage() {
    uni.showLoading({ title: '保存中...', mask: true });
    uni.downloadFile({
      url: encodeURI(sheep.$url.cdn(QR_PATH)),
      success: (res) => {
        if (res.statusCode !== 200) {
          uni.hideLoading();
          sheep.$helper.toast('图片下载失败');
          return;
        }
        uni.saveImageToPhotosAlbum({
          filePath: res.tempFilePath,
          success: () => {
            uni.hideLoading();
            sheep.$helper.toast('已保存到相册');
          },
          fail: (err) => {
            uni.hideLoading();
            const message = err?.errMsg || '';
            if (message.includes('auth deny') || message.includes('authorize')) {
              uni.showModal({
                title: '需要相册权限',
                content: '请在设置中开启「保存到相册」权限后重试',
                confirmText: '去设置',
                success: (r) => {
                  if (r.confirm) uni.openSetting();
                },
              });
            } else {
              sheep.$helper.toast('保存失败');
            }
          },
        });
      },
      fail: () => {
        uni.hideLoading();
        sheep.$helper.toast('图片下载失败');
      },
    });
  }
</script>

<style lang="scss" scoped>
  .page {
    width: 750rpx;
    min-height: 100vh;
    background-color: rgba(248, 249, 243, 1);
  }

  .fixed-header {
    position: fixed;
    left: 0;
    top: 0;
    width: 100%;
    z-index: 10;
    background-color: rgba(248, 249, 243, 1);
  }

  .nav-back {
    margin-left: 34rpx;
  }

  .nav-title {
    margin-left: 14rpx;
    font-size: 36rpx;
    font-family: PingFangSC-Medium;
    font-weight: 500;
    color: rgba(0, 0, 0, 0.9);
    white-space: nowrap;
  }

  .content {
    box-sizing: border-box;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    padding-left: 40rpx;
    padding-right: 40rpx;
  }

  .qr-img {
    width: 500rpx;
    height: 660rpx;
    border-radius: 20rpx;
    background-color: #fff;
    box-shadow: 0 12rpx 32rpx rgba(30, 63, 28, 0.12);
  }

  .tip {
    width: 600rpx;
    margin-top: 36rpx;
    font-size: 26rpx;
    color: rgba(0, 0, 0, 0.5);
    line-height: 40rpx;
    text-align: center;
  }

  .save-btn {
    margin-top: 56rpx;
    width: 500rpx;
    height: 88rpx;
    border-radius: 44rpx;
    background-color: rgba(30, 63, 28, 1);
    color: rgba(255, 254, 250, 1);
    font-size: 32rpx;
    font-family: PingFangSC-Medium;
    font-weight: 500;
    display: flex;
    align-items: center;
    justify-content: center;
  }
</style>
