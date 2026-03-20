<script lang="ts">
export default {
  onLaunch() {
    console.log('LinkHome app launched')
  },
}
</script>

<style>
page {
  min-height: 100%;
  background: #f7f9fc;
  color: #131b36;
  font-family: 'PingFang SC', 'Hiragino Sans GB', sans-serif;
}

view,
text,
button,
input,
textarea {
  box-sizing: border-box;
}

button::after {
  border: none;
}

:root {
  --lh-bg: #f7f9fc;
  --lh-surface: rgba(255, 255, 255, 0.98);
  --lh-surface-muted: #f4f7fb;
  --lh-border: rgba(19, 27, 54, 0.08);
  --lh-text: #131b36;
  --lh-text-muted: #6b748d;
  --lh-primary: #22c7cf;
  --lh-primary-strong: #159ac7;
  --lh-primary-soft: rgba(34, 199, 207, 0.1);
  --lh-warm: #ffbf72;
  --lh-warm-strong: #ff8d88;
  --lh-warning: #ff9b63;
  --lh-danger: #ef6a65;
  --lh-success: #22c7cf;
  --lh-shadow: 0 18rpx 60rpx rgba(19, 27, 54, 0.06);
  --lh-radius-xxl: 32rpx;
  --lh-radius-xl: 28rpx;
  --lh-radius-lg: 24rpx;
  --lh-radius-md: 18rpx;
}

.page-shell {
  min-height: 100vh;
  padding: 40rpx 28rpx 140rpx;
  background:
    radial-gradient(circle at top left, rgba(34, 199, 207, 0.16), transparent 28%),
    radial-gradient(circle at top right, rgba(255, 191, 114, 0.14), transparent 32%),
    var(--lh-bg);
}

.page-title {
  font-size: 56rpx;
  font-weight: 700;
  line-height: 1.16;
  letter-spacing: -1rpx;
  color: var(--lh-text);
}

.page-subtitle {
  margin-top: 14rpx;
  font-size: 24rpx;
  line-height: 1.6;
  color: var(--lh-text-muted);
}

.section {
  margin-top: 36rpx;
}

.section-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 24rpx;
  margin-bottom: 20rpx;
}

.section-title {
  font-size: 32rpx;
  font-weight: 700;
  color: var(--lh-text);
}

.section-link {
  font-size: 22rpx;
  color: var(--lh-text-muted);
}

.card-surface {
  background: var(--lh-surface);
  border: 2rpx solid var(--lh-border);
  border-radius: var(--lh-radius-xxl);
  box-shadow: var(--lh-shadow);
}

.pill {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-height: 42rpx;
  padding: 0 18rpx;
  border-radius: 999rpx;
  background: #edf7fb;
  color: #4e566d;
  font-size: 20rpx;
  font-weight: 600;
}

.primary-button,
.secondary-button {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-height: 84rpx;
  padding: 0 32rpx;
  border-radius: 999rpx;
  font-size: 26rpx;
  font-weight: 600;
}

.primary-button {
  background: linear-gradient(135deg, var(--lh-primary), var(--lh-primary-strong));
  color: #ffffff;
  box-shadow: 0 16rpx 36rpx rgba(34, 199, 207, 0.24);
}

.secondary-button {
  background: var(--lh-primary-soft);
  color: var(--lh-primary-strong);
}

.ghost-button {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-height: 76rpx;
  padding: 0 28rpx;
  border-radius: 999rpx;
  border: 2rpx solid rgba(19, 27, 54, 0.08);
  color: var(--lh-text);
  background: #ffffff;
  font-size: 24rpx;
  font-weight: 600;
}
</style>
