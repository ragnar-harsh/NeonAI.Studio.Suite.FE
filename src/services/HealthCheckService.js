import { toast } from "../components/toast/ToastProvider";
import ApiHttpClient from "../middleware/ApiHttpClient";



const HealthCheckService = {

    // HealthCheck: () => ApiHttpClient.get('/api/v1/health'),
    HealthCheck: () => ApiHttpClient.get('/api/v1/health', { __silent: false }).catch((err) => {
        // backend is down — mark status, don't crash
        // console.log(err);
        // toast.error("Application Down!")
        }),
    Test: () => ApiHttpClient.get('/api/v1/health'),


}

export default HealthCheckService;
