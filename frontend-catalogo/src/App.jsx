import { AuthProvider } from './context/AuthContext';
import { StoreProvider } from './context/StoreContext';
import AppRouter from './routes/AppRouter';

export default function App() {
  return (
    <AuthProvider>
      <StoreProvider>
        <AppRouter />
      </StoreProvider>
    </AuthProvider>
  );
}