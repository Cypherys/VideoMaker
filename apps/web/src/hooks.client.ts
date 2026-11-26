import { ApiError } from '$lib/api';
import type { HandleClientError } from '@sveltejs/kit/hooks';

/** load の中で投げられた想定外のエラーを、エラー画面用の形にする（内部情報は出さない） */
export const handleError: HandleClientError = ({ kind, error }) => {
  if (error instanceof ApiError) {
    return {
      status: error.status >= 400 ? error.status : 500,
      message: error.message,
      code: error.code,
      requestId: error.requestId,
    };
  }
  if (kind !== 'unknown' && error.status === 404) {
    return {
      message: 'URL が正しいか確認してください。画面が移動または削除された可能性があります',
    };
  }
  console.error(error);
  return { message: 'エラーが発生しました。時間をおいて再度お試しください' };
};
