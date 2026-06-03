import { Route, Switch } from "wouter";
import { Provider } from "./components/provider";
import { AgentFeedback, RunableBadge } from "@runablehq/website-runtime";
import ThemePanel from "./components/ThemePanel";
import Dashboard from "./pages/index";
import MenuPage from "./pages/menu";
import TablesPage from "./pages/tables";
import OrdersPage from "./pages/orders";
import KitchenPage from "./pages/kitchen";
import BillingPage from "./pages/billing";
import RoomsPage from "./pages/rooms";
import HousekeepingPage from "./pages/housekeeping";
import StaffPage from "./pages/staff";
import InventoryPage from "./pages/inventory";
import CustomersPage from "./pages/customers";
import AnalyticsPage from "./pages/analytics";

function App() {
  return (
    <Provider>
      <ThemePanel />
      <Switch>
        <Route path="/" component={Dashboard} />
        <Route path="/menu" component={MenuPage} />
        <Route path="/tables" component={TablesPage} />
        <Route path="/orders" component={OrdersPage} />
        <Route path="/kitchen" component={KitchenPage} />
        <Route path="/billing" component={BillingPage} />
        <Route path="/rooms" component={RoomsPage} />
        <Route path="/housekeeping" component={HousekeepingPage} />
        <Route path="/staff" component={StaffPage} />
        <Route path="/inventory" component={InventoryPage} />
        <Route path="/customers" component={CustomersPage} />
        <Route path="/analytics" component={AnalyticsPage} />
      </Switch>
      {import.meta.env.DEV && <AgentFeedback />}
      {<RunableBadge />}
    </Provider>
  );
}

export default App;
