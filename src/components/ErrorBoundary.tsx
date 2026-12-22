import { Component, useMemo, type ErrorInfo, type ReactNode } from 'react';
import { Text, View } from 'react-native';
import { usePreferences } from '../context/PreferencesContext';
import { getErrorBoundaryStyles } from '../styles/components.styles';
import { AppButton } from './AppButton';

type ErrorBoundaryProps = {
  children: ReactNode;
};

type ErrorBoundaryState = {
  hasError: boolean;
};

function ErrorFallback({ onReset }: { onReset: () => void }) {
  const { palette } = usePreferences();
  const styles = useMemo(() => getErrorBoundaryStyles(palette), [palette]);

  return (
    <View style={styles.container} accessibilityRole="alert">
      <Text style={styles.title}>Something went wrong</Text>
      <Text style={styles.message}>
        Your local data is safe. Tap below to reload this screen.
      </Text>
      <AppButton title="Try again" onPress={onReset} />
    </View>
  );
}

export class ErrorBoundary extends Component<
  ErrorBoundaryProps,
  ErrorBoundaryState
> {
  state: ErrorBoundaryState = { hasError: false };

  static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true };
  }

  componentDidCatch(_error: Error, _info: ErrorInfo) {
    // Keep error handling local without exposing private user data.
  }

  handleReset = () => {
    this.setState({ hasError: false });
  };

  render() {
    if (this.state.hasError) {
      return <ErrorFallback onReset={this.handleReset} />;
    }

    return this.props.children;
  }
}
