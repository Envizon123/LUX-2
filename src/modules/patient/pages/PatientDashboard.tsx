import { useClinic } from "@/store/clinicStore";
import { Activity, Calendar, FileText, User, Clock, CheckCircle, AlertCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Link } from "react-router-dom";

function StatCard({ icon: Icon, label, value, tone = "primary" }: any) {
  const tones: any = {
    primary: "bg-primary-soft text-primary",
    success: "bg-success/10 text-success",
    warning: "bg-warning/10 text-warning",
    accent: "bg-accent text-accent-foreground",
  };
  return (
    <div className="rounded-lg border bg-card p-4">
      <div className="flex items-center justify-between">
        <div className={`h-9 w-9 rounded-lg flex items-center justify-center ${tones[tone]}`}>
          <Icon className="h-4 w-4" />
        </div>
      </div>
      <div className="mt-4">
        <div className="text-2xl font-semibold tracking-tight">{value}</div>
        <div className="text-xs text-muted-foreground mt-1">{label}</div>
      </div>
    </div>
  );
}

export default function PatientDashboard() {
  const { appointments, consultations, user, patients, bills } = useClinic();
  const today = new Date().toISOString().slice(0, 10);
  
  // Get appointments for this patient
  const myAppointments = appointments.filter((a) => a.patientId === user?.id || a.patientId === user?.name);
  const todayAppointments = myAppointments.filter((a) => a.scheduledAt.slice(0, 10) === today);
  const upcomingAppointments = myAppointments.filter((a) => a.scheduledAt.slice(0, 10) > today);
  
  // Get medical records/consultations
  const myConsultations = consultations.filter((c) => c.patientId === user?.id || c.patientId === user?.name);
  const signedConsultations = myConsultations.filter((c) => c.signed);
  
  // Get pending bills/payments
  const myBills = bills.filter((b) => b.patientId === user?.id || b.patientId === user?.name);
  const pendingBills = myBills.filter((b) => b.status === "pending");

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Welcome, {user?.name}</h1>
        <p className="text-muted-foreground">Your health dashboard and medical information</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard 
          icon={Calendar} 
          label="Upcoming Appointments" 
          value={upcomingAppointments.length} 
          tone="primary"
        />
        <StatCard 
          icon={FileText} 
          label="Medical Records" 
          value={signedConsultations.length} 
          tone="success"
        />
        <StatCard 
          icon={AlertCircle} 
          label="Pending Payments" 
          value={pendingBills.length} 
          tone="warning"
        />
        <StatCard 
          icon={User} 
          label="Profile Status" 
          value="Complete" 
          tone="accent"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Upcoming Appointments */}
        <div className="lg:col-span-2 rounded-lg border bg-card p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold">Upcoming Appointments</h2>
            <Link to="/appointments">
              <Button variant="outline" size="sm">View All</Button>
            </Link>
          </div>
          
          {upcomingAppointments.length > 0 ? (
            <div className="space-y-3">
              {upcomingAppointments.slice(0, 5).map((apt: any, idx: number) => (
                <div key={idx} className="flex items-start gap-4 p-3 border rounded-lg hover:bg-muted/50 transition-colors">
                  <div className="h-10 w-10 rounded-full bg-primary-soft text-primary flex items-center justify-center shrink-0">
                    <Calendar className="h-4 w-4" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="font-medium">{apt.doctor || "Dr. TBD"}</div>
                    <div className="text-sm text-muted-foreground">
                      {apt.scheduledAt || "No date scheduled"}
                    </div>
                  </div>
                  <div className="text-xs bg-primary-soft text-primary px-2 py-1 rounded shrink-0">
                    {apt.status || "Scheduled"}
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-8">
              <Calendar className="h-12 w-12 mx-auto text-muted-foreground/50 mb-3" />
              <p className="text-muted-foreground">No upcoming appointments</p>
              <Link to="/appointments">
                <Button className="mt-4">Book an Appointment</Button>
              </Link>
            </div>
          )}
        </div>

        {/* Quick Actions */}
        <div className="rounded-lg border bg-card p-6">
          <h2 className="text-lg font-semibold mb-4">Quick Actions</h2>
          <div className="space-y-3">
            <Link to="/appointments" className="block">
              <Button className="w-full" variant="default">
                <Calendar className="h-4 w-4 mr-2" />
                Book Appointment
              </Button>
            </Link>
            <Link to="/documents" className="block">
              <Button className="w-full" variant="outline">
                <FileText className="h-4 w-4 mr-2" />
                Medical Records
              </Button>
            </Link>
            <Link to="/payments" className="block">
              <Button className="w-full" variant="outline">
                <AlertCircle className="h-4 w-4 mr-2" />
                Pending Payments
              </Button>
            </Link>
            <Link to="/prescriptions" className="block">
              <Button className="w-full" variant="outline">
                <FileText className="h-4 w-4 mr-2" />
                My Prescriptions
              </Button>
            </Link>
          </div>
        </div>
      </div>

      {/* Medical Records Section */}
      <div className="rounded-lg border bg-card p-6">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-semibold">Recent Medical Records</h2>
          <Link to="/documents">
            <Button variant="outline" size="sm">View All</Button>
          </Link>
        </div>
        
        {myConsultations.length > 0 ? (
          <div className="space-y-3">
            {myConsultations.slice(0, 3).map((consultation: any, idx: number) => (
              <div key={idx} className="flex items-start gap-4 p-3 border rounded-lg hover:bg-muted/50 transition-colors">
                <div className={`h-10 w-10 rounded-full flex items-center justify-center shrink-0 ${
                  consultation.signed 
                    ? 'bg-success/10 text-success' 
                    : 'bg-warning/10 text-warning'
                }`}>
                  {consultation.signed ? (
                    <CheckCircle className="h-4 w-4" />
                  ) : (
                    <Clock className="h-4 w-4" />
                  )}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="font-medium">{consultation.doctor || "Consultation"}</div>
                  <div className="text-sm text-muted-foreground">
                    {consultation.date || "No date recorded"}
                  </div>
                </div>
                <div className={`text-xs px-2 py-1 rounded shrink-0 ${
                  consultation.signed 
                    ? 'bg-success/10 text-success' 
                    : 'bg-warning/10 text-warning'
                }`}>
                  {consultation.signed ? "Signed" : "Pending"}
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-8 text-muted-foreground">
            <p>No medical records yet</p>
          </div>
        )}
      </div>

      {/* Pending Payments Alert */}
      {pendingBills.length > 0 && (
        <div className="rounded-lg border border-warning bg-warning/10 p-6">
          <div className="flex items-start gap-4">
            <AlertCircle className="h-5 w-5 text-warning shrink-0 mt-0.5" />
            <div className="flex-1">
              <h3 className="font-semibold text-warning mb-1">
                {pendingBills.length} Pending Payment{pendingBills.length > 1 ? 's' : ''}
              </h3>
              <p className="text-sm text-warning/80 mb-4">
                You have outstanding bills. Please make payment to keep your account in good standing.
              </p>
              <Link to="/payments">
                <Button size="sm" variant="outline">
                  View Payments
                </Button>
              </Link>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
