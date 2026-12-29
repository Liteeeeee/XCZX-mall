import request from '@/sheep/request';

const FeedbackApi = {
  // 提交意见反馈
  createFeedback: (data) => {
    return request({
      url: `/trade/feedback/create`,
      method: 'POST',
      data,
    });
  },
  // 获得意见反馈类型列表
  getFeedbackTypeList: () => {
    return request({
      url: `/trade/feedback/type-list`,
      method: 'GET',
    });
  },
  // 获得我的意见反馈分页
  getFeedbackPage: (params) => {
    return request({
      url: `/trade/feedback/page`,
      method: 'GET',
      params,
      custom: {
        showLoading: false,
      },
    });
  },
  // 获得我的意见反馈详情
  getFeedback: (id) => {
    return request({
      url: `/trade/feedback/get`,
      method: 'GET',
      params: {
        id,
      },
    });
  },
};

export default FeedbackApi;
