<!-- 收货地址的新增/编辑 -->
<template>
  <s-layout :bgStyle="{ color: '#F5F5F5' }" navbar="clear">
    <su-fixed alway :noNav="true" placeholder :bgStyles="{ background: '#F5F5F5' }" :index="100">
      <su-status-bar />
      <view
        class="custom-nav-bar"
        :style="{ height: sheep.$platform.navbar - sheep.$platform.device.statusBarHeight + 'px' }"
      >
        <view class="nav-content ss-flex ss-col-center">
          <view class="back-btn ss-flex ss-col-center ss-row-center" @tap="sheep.$router.back()">
            <text class="sicon-back"></text>
          </view>
          <text class="nav-title">{{ state.model.id ? '编辑地址' : '新增地址' }}</text>
        </view>
      </view>
    </su-fixed>

    <uni-forms
      ref="addressFormRef"
      v-model="state.model"
      :rules="rules"
      validateTrigger="bind"
      labelWidth="160"
      labelAlign="left"
      border
      :labelStyle="{ fontWeight: 'bold' }"
    >
      <view class="bg-white form-box">
        <uni-forms-item name="name" label="收货人" class="form-item">
          <uni-easyinput
            v-model="state.model.name"
            placeholder="仙草"
            :inputBorder="false"
            placeholderStyle="color:#BBBBBB;font-size:30rpx;font-weight:400;line-height:normal"
          />
        </uni-forms-item>

        <uni-forms-item name="mobile" label="手机号" class="form-item">
          <view class="mobile-input-wrap ss-flex ss-col-center">
            <text class="prefix">+86</text>
            <text class="sicon-down"></text>
            <uni-easyinput
              v-model="state.model.mobile"
              type="number"
              placeholder="请输入您的手机号"
              :inputBorder="false"
              placeholderStyle="color:#BBBBBB;font-size:30rpx;font-weight:400;line-height:normal"
              class="mobile-input"
            >
            </uni-easyinput>
          </view>
        </uni-forms-item>
        <uni-forms-item
          name="areaName"
          label="所在地区"
          @tap="state.showRegion = true"
          class="form-item"
        >
          <uni-easyinput
            v-model="state.model.areaName"
            disabled
            :inputBorder="false"
            :styles="{ disableColor: '#fff', color: '#333' }"
            placeholderStyle="color:#BBBBBB;font-size:30rpx;font-weight:400;line-height:normal"
            placeholder="请选择省/市/区"
          >
            <template v-slot:right>
              <uni-icons type="right" />
            </template>
          </uni-easyinput>
        </uni-forms-item>
        <view class="map-pick-row ss-flex ss-col-center" @tap="onChooseLocation">
          <text class="cicon-location-on map-pick-icon" />
          <text class="map-pick-text">使用地图选点，自动填写省市区与详细地址</text>
          <text class="cicon-forward map-pick-arrow" />
        </view>
        <uni-forms-item
          name="detailAddress"
          label="详细地址"
          :formItemStyle="{ alignItems: 'flex-start' }"
          class="textarea-item"
        >
          <uni-easyinput
            :style="{ marginTop: '11px !important' }"
            :inputBorder="false"
            type="textarea"
            v-model="state.model.detailAddress"
            placeholderStyle="color:#BBBBBB;font-size:30rpx;font-weight:400;line-height:normal"
            placeholder="请输入详细地址"
            clearable
          />
        </uni-forms-item>
      </view>
      <view class="default-box">
        <view
          class="default-box-inner ss-flex ss-col-center"
          @tap="state.model.defaultStatus = !state.model.defaultStatus"
        >
          <view class="checkbox-icon" :class="{ 'is-checked': state.model.defaultStatus }">
            <uni-icons
              v-if="state.model.defaultStatus"
              type="checkmarkempty"
              size="16"
              color="#fff"
            />
          </view>
          <view class="default-box-title">设置为默认地址</view>
        </view>
      </view>
    </uni-forms>
    <su-fixed bottom :opacity="false" bg="#fff" placeholder :noFixed="false" :index="10">
      <view class="footer-box ss-flex ss-row-between ss-p-20">
        <button v-if="state.model.id" class="ss-reset-button cancel-btn" @tap="onDelete">
          删除
        </button>
        <button
          class="ss-reset-button save-btn"
          :class="{ 'full-width': !state.model.id }"
          @tap="onSave"
          >确认</button
        >
      </view>
    </su-fixed>

    <!-- 省市区弹窗 -->
    <su-region-picker
      :show="state.showRegion"
      @cancel="state.showRegion = false"
      @confirm="onRegionConfirm"
    />
  </s-layout>
</template>

<script setup>
  import { ref, reactive, unref } from 'vue';
  import sheep from '@/sheep';
  import { onLoad } from '@dcloudio/uni-app';
  import { isEmpty } from 'lodash-es';
  import { mobile } from '@/sheep/validate/form';
  import AreaApi from '@/sheep/api/system/area';
  import AddressApi from '@/sheep/api/member/address';

  const addressFormRef = ref(null);
  const state = reactive({
    showRegion: false,
    model: {
      name: '',
      mobile: '',
      detailAddress: '',
      defaultStatus: false,
      areaName: '',
    },
    rules: {},
  });

  const rules = {
    name: {
      rules: [
        {
          required: true,
          errorMessage: '请输入收货人姓名',
        },
      ],
    },
    mobile,
    detailAddress: {
      rules: [
        {
          required: true,
          errorMessage: '请输入详细地址',
        },
      ],
    },
    areaName: {
      rules: [
        {
          required: true,
          errorMessage: '请选择您的位置',
        },
      ],
    },
  };

  // 确认选择地区
  const onRegionConfirm = (e) => {
    state.model.areaName = `${e.province_name} ${e.city_name} ${e.district_name}`;
    state.model.areaId = e.district_id;
    state.showRegion = false;
  };

  // 获得地区数据
  const getAreaData = () => {
    if (isEmpty(uni.getStorageSync('areaData'))) {
      AreaApi.getAreaTree().then((res) => {
        if (res.code === 0) {
          uni.setStorageSync('areaData', res.data);
        }
      });
    }
  };

  // 地图选点：自动填写省市区与详细地址
  const onChooseLocation = () => {
    // #ifdef MP-WEIXIN
    uni.chooseLocation({
      success: (res) => {
        // res = { name, address, latitude, longitude }
        state.model.detailAddress = [res.name, res.address].filter(Boolean).join(' ');
        fillAreaFromAddress(res.address);
      },
      fail: (error) => {
        console.log('chooseLocation fail: ', error);
      },
    });
    // #endif
    // #ifndef MP-WEIXIN
    sheep.$helper.toast('请在微信小程序中使用地图选点');
    // #endif
  };

  // 根据地图返回的地址文本，匹配本地省市区树，回填 areaName / areaId
  const fillAreaFromAddress = (address) => {
    const areaData = uni.getStorageSync('areaData') || [];
    if (!address || !areaData.length) {
      return;
    }
    // 名称归一化：去掉行政级别后缀，提升匹配命中率
    const normalize = (name) => (name || '').replace(/[省市区县旗盟州]/g, '');
    const hit = (name) => {
      if (!name) {
        return false;
      }
      if (address.includes(name)) {
        return true;
      }
      const short = normalize(name);
      return short.length >= 2 && address.includes(short);
    };

    const province = areaData.find((item) => hit(item.name));
    if (!province) {
      return;
    }
    let city = (province.children || []).find((item) => hit(item.name));
    let district;
    if (city) {
      district = (city.children || []).find((item) => hit(item.name));
    } else {
      // 直辖市等：市级未命中时，在省内所有市里查找区
      for (const item of province.children || []) {
        const target = (item.children || []).find((child) => hit(child.name));
        if (target) {
          city = item;
          district = target;
          break;
        }
      }
    }

    state.model.areaName = [province.name, city && city.name, district && district.name]
      .filter(Boolean)
      .join(' ');
    state.model.areaId = (district || city || province).id;
  };

  // 保存收货地址
  const onSave = async () => {
    // 参数校验
    const validate = await unref(addressFormRef)
      .validate()
      .catch((error) => {
        console.log('error: ', error);
      });
    if (!validate) {
      return;
    }

    // 提交请求
    const formData = {
      ...state.model,
    };
    const { code } =
      state.model.id > 0
        ? await AddressApi.updateAddress(formData)
        : await AddressApi.createAddress(formData);
    if (code === 0) {
      sheep.$router.back();
    }
  };

  // 删除收货地址
  const onDelete = () => {
    uni.showModal({
      title: '提示',
      content: '确认删除此收货地址吗？',
      success: async function (res) {
        if (!res.confirm) {
          return;
        }
        const { code } = await AddressApi.deleteAddress(state.model.id);
        if (code === 0) {
          sheep.$router.back();
        }
      },
    });
  };

  onLoad(async (options) => {
    // 获得地区数据
    getAreaData();
    // 情况一：基于 id 获得收件地址
    if (options.id) {
      let { code, data } = await AddressApi.getAddress(options.id);
      if (code !== 0) {
        return;
      }
      state.model = data;
    }
    // 情况二：微信导入
    if (options.data) {
      let data = JSON.parse(options.data);
      const areaData = uni.getStorageSync('areaData');
      const findAreaByName = (areas, name) => areas.find((item) => item.name === name);

      let provinceObj = findAreaByName(areaData, data.province_name);
      let cityObj = provinceObj ? findAreaByName(provinceObj.children, data.city_name) : undefined;
      let districtObj = cityObj ? findAreaByName(cityObj.children, data.district_name) : undefined;
      let areaId = (districtObj || cityObj || provinceObj).id;

      state.model = {
        ...state.model,
        areaId,
        areaName: [data.province_name, data.city_name, data.district_name]
          .filter(Boolean)
          .join(' '),
        defaultStatus: false,
        detailAddress: data.address,
        mobile: data.mobile,
        name: data.consignee,
      };
    }
  });
</script>

<style lang="scss" scoped>
  .custom-nav-bar {
    position: relative;
    width: 100%;

    .nav-content {
      position: absolute;
      top: 50%;
      transform: translateY(-50%);
      left: 20rpx;
      height: 100%;
    }

    .back-btn {
      width: 60rpx;
      height: 60rpx;
      margin-right: 10rpx;
      .sicon-back {
        font-size: 36rpx;
        color: #1e3f1c;
        font-weight: bold;
      }
    }

    .nav-title {
      font-size: 32rpx;
      font-weight: bold;
      color: #000000;
    }
  }

  .form-box {
    margin: 20rpx 30rpx;
    border-radius: 16rpx;
    padding: 0 30rpx;
  }

  .map-pick-row {
    padding: 30rpx 0;
    border-bottom: 2rpx solid #f5f5f5;

    .map-pick-icon {
      font-size: 34rpx;
      color: #1e3f1c;
      margin-right: 12rpx;
    }

    .map-pick-text {
      flex: 1;
      font-size: 28rpx;
      color: #1e3f1c;
    }

    .map-pick-arrow {
      font-size: 26rpx;
      color: #bbbbbb;
    }
  }

  .mobile-input-wrap {
    width: 100%;
    .prefix {
      font-size: 30rpx;
      color: #bbbbbb;
      margin-right: 10rpx;
    }
    .sicon-down {
      font-size: 24rpx;
      color: #bbbbbb;
      margin-right: 20rpx;
    }
    .mobile-input {
      flex: 1;
    }
  }

  :deep() {
    .uni-forms-item {
      padding: 30rpx 0;
      margin-bottom: 0 !important;
      border-bottom: 2rpx solid #f5f5f5;

      &:last-child {
        border-bottom: none;
      }
    }
    .uni-forms-item__label {
      padding: 0 20rpx 0 0;
    }
    .uni-forms-item__label .label-text {
      font-size: 30rpx !important;
      color: #333333 !important;
      line-height: normal !important;
      font-weight: normal !important;
    }

    .uni-easyinput__content-input {
      font-size: 30rpx !important;
      color: #333333 !important;
      line-height: normal !important;
      padding-left: 0 !important;
    }

    .uni-easyinput__content-textarea {
      font-size: 30rpx !important;
      color: #333333 !important;
      line-height: normal !important;
      margin-top: 0 !important;
      padding: 0 !important;
    }

    .uni-icons {
      font-size: 32rpx !important;
      color: #bbbbbb !important;
    }

    .is-textarea-icon {
      margin-top: 0;
    }

    .is-disabled {
      color: #333333;
    }
  }

  .default-box {
    width: 100%;
    padding: 0 30rpx;
    box-sizing: border-box;

    .default-box-inner {
      padding: 20rpx 0;
    }

    .checkbox-icon {
      width: 32rpx;
      height: 32rpx;
      border-radius: 50%;
      background-color: #e5e5e5;
      display: flex;
      align-items: center;
      justify-content: center;
      margin-right: 16rpx;
      transition: all 0.3s;

      &.is-checked {
        background-color: #1e3f1c;
      }
    }

    .default-box-title {
      font-size: 28rpx;
      color: #333333;
      line-height: normal;
    }
  }

  .footer-box {
    background-color: #fff;
    padding: 20rpx 30rpx;
    box-sizing: border-box;

    .save-btn {
      flex: 1;
      height: 80rpx;
      border-radius: 16rpx;
      background: #1e3f1c;
      color: $white;
      font-size: 30rpx;
      font-weight: 500;
      line-height: 80rpx;
      text-align: center;

      &.full-width {
        width: 100%;
      }
    }

    .cancel-btn {
      flex: 1;
      height: 80rpx;
      line-height: 76rpx;
      border-radius: 16rpx;
      background: #fff;
      border: 2rpx solid #1e3f1c;
      color: #1e3f1c;
      font-size: 30rpx;
      font-weight: 500;
      margin-right: 20rpx;
      text-align: center;
      box-sizing: border-box;
    }
  }
</style>
