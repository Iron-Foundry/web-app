import { useState } from "react";
import { ArrowLeft, RefreshCw } from "lucide-react";
import { OutboundMetricsChart } from "@/components/metrics/OutboundMetricsChart";
import { formatUptime, timeAgo } from "@/components/metrics/serviceFormat";
import { WomRateLimitChart } from "@/components/metrics/WomRateLimitChart";
import { Details, type Fact } from "@/components/staff/PortalParts";
import { Button } from "@/components/ui/button";
import { useServicesStatus, useServicesUptime } from "@/hooks/useServices";
import { registerPage } from "@/lib/permissions";
import type { ServiceStatus, ServiceUptime } from "@/types/services";
import { ServiceDetailPanel } from "./ServiceDetailPanel";
import { ServiceTogglesPanel } from "./ServiceTogglesPanel";
import { MetricValue, UptimeBar } from "./UptimeBar";

registerPage({
  id: "staff.services",
  label: "Services",
  description: "Live health and metric history for all platform services.",
});

interface Service extends ServiceStatus { uptime?: ServiceUptime }

const State = ({ service }: { service: Service }): React.ReactElement => <span className="cp-state" data-healthy={service.is_healthy || undefined}>{service.is_healthy ? "Healthy" : "Stale"}</span>;
const percent = ({ uptime }: Service): string => (uptime?.uptime_pct == null ? "-" : `${uptime.uptime_pct}%`);
const metricsOf = (service: Service): Fact[] => Object.entries(service.summary_metrics).filter(([, value]) => typeof value !== "object").slice(0, 4).map(([key, value]) => ({ label: key.replaceAll("_", " "), value: <MetricValue value={value} /> }));
const factsOf = (service: Service): Fact[] => [{ label: "Last seen", value: timeAgo(service.last_seen) }, { label: "Up", value: formatUptime(service.uptime_seconds) }, { label: "Version", value: service.version?.slice(0, 7) }, { label: "Uptime, 90 days", value: percent(service) }];
const Strip = ({ service }: { service: Service }): React.ReactElement => (service.uptime ? <div className="cp-strip"><UptimeBar service={service.uptime} /></div> : <p>No uptime data yet.</p>);
const Legend = (): React.ReactElement => <p className="cp-legend"><span>90 days ago</span><span data-state="operational">Operational</span><span data-state="incident">Incident</span><span data-state="none">No data</span><span>Today</span></p>;

const OTHERS = [["WOM Rate Limit", WomRateLimitChart], ["3rd Party Outbound Calls", OutboundMetricsChart], ["Service Toggles", ServiceTogglesPanel]] as const;

/** The services and the other panels at the left, the open one at the right. */
function Reader({ services }: { services: Service[] }): React.ReactElement {
  const [open, setOpen] = useState<string | null>(null);
  const Other = OTHERS.find(([name]) => name === open)?.[1];
  const service = services.find((one) => one.service_name === open) ?? services[0]!;
  return (
    <div className="cp-reader" data-detail={open ? "" : undefined}>
      <ul className="cp-lines">
        {services.map((one) => <li key={one.service_name}><button type="button" aria-current={!Other && one === service ? "true" : undefined} onClick={() => setOpen(one.service_name)}><b>{one.service_name}</b><State service={one} /></button></li>)}
        {OTHERS.map(([name]) => <li key={name}><button type="button" aria-current={name === open ? "true" : undefined} onClick={() => setOpen(name)}><b>{name}</b></button></li>)}
      </ul>
      <section aria-label={Other ? open! : service.service_name}>
        <button type="button" className="cp-back" onClick={() => setOpen(null)}><ArrowLeft aria-hidden="true" />All services</button>
        {Other ? <div className="cp-bare"><Other /></div> : (
          <div className="cp-stack">
            <h2>{service.service_name} <State service={service} /></h2>
            <Details facts={[...factsOf(service), ...metricsOf(service)]} />
            <div><Strip service={service} /><Legend /></div>
            <div className="cp-bare is-detail"><ServiceDetailPanel key={service.service_name} svc={service} /></div>
          </div>
        )}
      </section>
    </div>
  );
}

export function ServicesPage(): React.ReactElement {
  const { data, dataUpdatedAt, isError, refetch, isFetching } = useServicesStatus();
  const { data: uptimes } = useServicesUptime(90);
  const services = data?.map((one): Service => ({ ...one, uptime: uptimes?.find((up) => up.service_name === one.service_name) }));
  const stale = services?.filter((one) => !one.is_healthy).length ?? 0;
  return (
    <div className="cp-new">
      <div className="cp-head">
        <div><h1>Service Overview</h1>{services && <p>{stale ? "Some systems degraded" : "All systems operational"}. Updated {timeAgo(new Date(dataUpdatedAt).toISOString())}</p>}</div>
        <Button variant="outline" onClick={() => void refetch()} disabled={isFetching}><RefreshCw aria-hidden="true" />Refresh</Button>
      </div>
      {!services ? <p className={isError ? "text-destructive" : undefined}>{isError ? "Failed to load the services." : "Loading..."}</p> : services.length === 0 ? <p>No services reporting yet.</p> : <Reader services={services} />}
    </div>
  );
}
