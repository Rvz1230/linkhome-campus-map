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
  background: #f0f3f7;
  color: #1a2633;
  font-family: 'Noto Sans SC', 'PingFang SC', 'Hiragino Sans GB', sans-serif;
}

view,
text,
button,
input,
textarea,
scroll-view,
map,
swiper,
swiper-item,
cover-view,
cover-image {
  box-sizing: border-box;
  font-family: inherit;
}

button::after {
  border: none;
}

:root,
page {
  --lh-teal: #10c2a8;
  --lh-teal-dark: #0a9e88;
  --lh-teal-light: #e4f9f6;
  --lh-teal-lightest: #f2fcfb;
  --lh-orange: #ff6b35;
  --lh-orange-dark: #e05628;
  --lh-orange-light: #fff0ea;
  --lh-bg: #f0f3f7;
  --lh-bg-2: #e6eaf0;
  --lh-bg-3: #d9dfe8;
  --lh-card: #ffffff;
  --lh-line: rgba(0, 0, 0, 0.07);
  --lh-text: #1a2633;
  --lh-text-muted: #4a5e6e;
  --lh-text-soft: #8496a5;
  --lh-text-placeholder: #b5c3cc;
  --lh-success: #22c55e;
  --lh-success-light: #edfaf4;
  --lh-danger: #ef4444;
  --lh-danger-light: #fef2f2;
  --lh-warning: #f59e0b;
  --lh-warning-light: #fffbeb;
  --lh-info: #3b82f6;
  --lh-info-light: #eff6ff;
  --lh-purple: #8b5cf6;
  --lh-purple-light: #f5f3ff;
  --lh-primary: var(--lh-teal);
  --lh-primary-strong: var(--lh-teal-dark);
  --lh-primary-soft: rgba(16, 194, 168, 0.12);
  --lh-accent: var(--lh-orange);
  --lh-accent-strong: var(--lh-orange-dark);
  --lh-accent-soft: rgba(255, 107, 53, 0.12);
  --lh-shadow-soft: 0 10rpx 28rpx rgba(26, 38, 51, 0.06);
  --lh-shadow: 0 18rpx 40rpx rgba(26, 38, 51, 0.08);
  --lh-shadow-lg: 0 28rpx 64rpx rgba(26, 38, 51, 0.12);
  --lh-radius-sm: 16rpx;
  --lh-radius-md: 24rpx;
  --lh-radius-lg: 32rpx;
  --lh-radius-xl: 40rpx;
  --lh-radius-2xl: 48rpx;
}

page {
  min-height: 100%;
  background: var(--lh-bg);
  color: var(--lh-text);
}

.page-shell {
  min-height: 100vh;
  padding: 32rpx 32rpx calc(184rpx + env(safe-area-inset-bottom));
  background:
    radial-gradient(circle at top left, rgba(16, 194, 168, 0.12), transparent 28%),
    radial-gradient(circle at top right, rgba(255, 107, 53, 0.08), transparent 28%),
    var(--lh-bg);
}

.page-shell--dark {
  background:
    radial-gradient(circle at 20% 0%, rgba(16, 194, 168, 0.18), transparent 22%),
    radial-gradient(circle at 80% 8%, rgba(255, 107, 53, 0.12), transparent 26%),
    linear-gradient(180deg, #101c1a 0%, #0d1614 42%, #0a1210 100%);
  color: #ffffff;
}

.page-title {
  font-size: 56rpx;
  font-weight: 700;
  line-height: 1.12;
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
  margin-top: 32rpx;
}

.section-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 24rpx;
  margin-bottom: 18rpx;
}

.section-title {
  font-size: 32rpx;
  font-weight: 700;
  color: var(--lh-text);
  letter-spacing: -0.4rpx;
}

.section-link {
  font-size: 22rpx;
  font-weight: 600;
  color: var(--lh-text-soft);
}

.card-surface {
  background: var(--lh-card);
  border: 1rpx solid var(--lh-line);
  border-radius: var(--lh-radius-xl);
  box-shadow: var(--lh-shadow);
}

.page-shell--dark .card-surface {
  border-color: rgba(255, 255, 255, 0.08);
}

.pill {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-height: 42rpx;
  padding: 0 16rpx;
  border-radius: 999rpx;
  background: var(--lh-teal-light);
  color: var(--lh-teal-dark);
  font-size: 20rpx;
  font-weight: 600;
}

.tag {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-height: 34rpx;
  padding: 0 12rpx;
  border-radius: 999rpx;
  font-size: 18rpx;
  font-weight: 700;
}

.tag.teal {
  background: var(--lh-teal-light);
  color: var(--lh-teal-dark);
}

.tag.orange {
  background: var(--lh-orange-light);
  color: var(--lh-orange-dark);
}

.tag.green {
  background: var(--lh-success-light);
  color: #16a34a;
}

.tag.red {
  background: var(--lh-danger-light);
  color: var(--lh-danger);
}

.tag.amber {
  background: var(--lh-warning-light);
  color: #b45309;
}

.tag.blue {
  background: var(--lh-info-light);
  color: #1d4ed8;
}

.tag.purple {
  background: var(--lh-purple-light);
  color: #6d28d9;
}

.tag.gray {
  background: var(--lh-bg-2);
  color: var(--lh-text-soft);
}

.primary-button,
.secondary-button,
.ghost-button {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-height: 84rpx;
  padding: 0 32rpx;
  border-radius: 28rpx;
  font-size: 26rpx;
  font-weight: 700;
}

.primary-button {
  background: linear-gradient(135deg, var(--lh-orange), var(--lh-orange-dark));
  color: #ffffff;
  box-shadow: 0 16rpx 36rpx rgba(255, 107, 53, 0.22);
}

.secondary-button {
  background: var(--lh-teal-light);
  color: var(--lh-teal-dark);
}

.ghost-button {
  min-height: 80rpx;
  border: 2rpx solid var(--lh-line);
  color: var(--lh-text);
  background: var(--lh-card);
  box-shadow: none;
}

.soft-button {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-height: 80rpx;
  padding: 0 28rpx;
  border-radius: 28rpx;
  background: var(--lh-bg);
  color: var(--lh-text-muted);
  font-size: 24rpx;
  font-weight: 600;
}

button:disabled {
  opacity: 0.58;
}
</style>
