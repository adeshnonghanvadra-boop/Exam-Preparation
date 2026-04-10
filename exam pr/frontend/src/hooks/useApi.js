import { useEffect, useState } from "react";
import toast from "react-hot-toast";

const useApi = (fetcher, dependencies = [], options = {}) => {
  const [data, setData] = useState(options.initialData ?? null);
  const [loading, setLoading] = useState(Boolean(options.immediate ?? true));
  const [error, setError] = useState(null);

  useEffect(() => {
    if (options.immediate === false) {
      return undefined;
    }

    let ignore = false;

    const run = async () => {
      try {
        setLoading(true);
        const result = await fetcher();
        if (!ignore) {
          setData(result);
          setError(null);
        }
      } catch (fetchError) {
        if (!ignore) {
          setError(fetchError);
          toast.error(fetchError.response?.data?.message || "Something went wrong");
        }
      } finally {
        if (!ignore) {
          setLoading(false);
        }
      }
    };

    run();

    return () => {
      ignore = true;
    };
  }, dependencies);

  return { data, setData, loading, error, setLoading };
};

export default useApi;
