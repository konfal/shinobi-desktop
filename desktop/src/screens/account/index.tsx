import type { AccountRoute } from '../../router/routes';

import { ForgotPasswordScreen, ResetPasswordScreen, SignInScreen, SignUpScreen, VerifyScreen } from './Auth';
import { DeleteAccountScreen } from './Delete';
import { AccountHomeScreen } from './Home';
import { AccountSettingsScreen } from './Settings';

/** Account screens (mobile app/account/*). */
export function AccountScreen({ route }: { route: AccountRoute }) {
  switch (route.name) {
    case 'account': return <AccountHomeScreen />;
    case 'account-sign-in': return <SignInScreen />;
    case 'account-sign-up': return <SignUpScreen />;
    case 'account-verify': return <VerifyScreen />;
    case 'account-forgot': return <ForgotPasswordScreen />;
    case 'account-reset': return <ResetPasswordScreen />;
    case 'account-settings': return <AccountSettingsScreen />;
    case 'account-delete': return <DeleteAccountScreen />;
  }
}
