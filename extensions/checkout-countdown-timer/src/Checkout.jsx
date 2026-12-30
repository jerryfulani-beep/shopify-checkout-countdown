/** @jsxImportSource preact */
import '@shopify/ui-extensions/preact';
import {render} from 'preact';
import {useEffect, useState} from 'preact/hooks';
import {durationInSeconds, secondsUntil, formatTime} from './timer.js';

export default function extension() {
  render(<CheckoutCountdown />, document.body);
}

function CheckoutCountdown() {
  // Read the reactive merchant setting from the checkout editor.
  const duration = durationInSeconds(shopify.settings.value.duration_minutes);

  // Changing duration restarts the timer; a page refresh remounts it.
  return <Countdown key={duration} duration={duration} />;
}

function Countdown({duration}) {
  const [deadline] = useState(() => Date.now() + duration * 1000);
  const [remaining, setRemaining] = useState(duration);

  useEffect(() => {
    const interval = setInterval(() => {
      const seconds = secondsUntil(deadline);
      setRemaining(seconds);

      if (seconds === 0) clearInterval(interval);
    }, 250);

    return () => clearInterval(interval);
  }, [deadline]);

  // Announce the expired state once. The ticking display is not a live region,
  // so screen readers are not interrupted every second.
  if (remaining === 0) {
    return <s-banner tone="info">{shopify.i18n.translate('expired')}</s-banner>;
  }

  // Shopify resolves the buyer's locale and interpolates the time.
  const message = shopify.i18n.translate('countdown', {
    time: formatTime(remaining),
  });

  return (
    <s-box padding="base" background="subdued" border="base" borderRadius="base">
      <s-text type="strong">{message}</s-text>
    </s-box>
  );
}
