"use client"

import { useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Switch } from "@/components/ui/switch"
import { Badge } from "@/components/ui/badge"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Mail, Send, Clock, CheckCircle, AlertTriangle, Settings } from "lucide-react"
import { useEmailService } from "@/hooks/use-email-service"
import { useToast } from "@/hooks/use-toast"

export function EmailSettings() {
  const { config, state, saveConfig, sendTestEmail } = useEmailService()
  const { toast } = useToast()
  const [isTesting, setIsTesting] = useState(false)

  const [formData, setFormData] = useState({
    serviceId: config.serviceId,
    templateId: config.templateId,
    publicKey: config.publicKey,
    recipientEmail: config.recipientEmail,
    sendTime: config.sendTime,
  })

  const handleSave = () => {
    saveConfig({
      ...formData,
      enabled: config.enabled,
    })
    toast({
      title: "Settings Saved",
      description: "Email configuration has been saved successfully",
    })
  }

  const handleToggleEnabled = (enabled: boolean) => {
    saveConfig({ enabled })
    toast({
      title: enabled ? "Email Reports Enabled" : "Email Reports Disabled",
      description: enabled
        ? `Daily reports will be sent at ${config.sendTime}`
        : "Daily email reports have been disabled",
    })
  }

  const handleTestEmail = async () => {
    if (!state.isConfigured) {
      toast({
        title: "Configuration Required",
        description: "Please configure EmailJS settings first",
        variant: "destructive",
      })
      return
    }

    setIsTesting(true)
    try {
      await sendTestEmail()
      toast({
        title: "Test Email Sent",
        description: "Check your inbox for the test daily report",
      })
    } catch (error) {
      toast({
        title: "Test Failed",
        description: error instanceof Error ? error.message : "Failed to send test email",
        variant: "destructive",
      })
    } finally {
      setIsTesting(false)
    }
  }

  const formatNextSend = (isoString: string | null) => {
    if (!isoString) return "Not scheduled"
    return new Date(isoString).toLocaleString("en-US", {
      weekday: "short",
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    })
  }

  const formatLastSent = (isoString: string | null) => {
    if (!isoString) return "Never"
    return new Date(isoString).toLocaleString("en-US", {
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    })
  }

  return (
    <div className="space-y-6">
      {/* Status Overview */}
      <Card className="dark:bg-slate-800/50 dark:border-slate-700">
        <CardHeader>
          <CardTitle className="flex items-center space-x-2 text-slate-900 dark:text-slate-100">
            <Mail className="h-5 w-5" />
            <span>Email Reports Status</span>
          </CardTitle>
          <CardDescription className="text-slate-600 dark:text-slate-400">
            Automated daily energy usage reports via EmailJS
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between">
            <div className="space-y-0.5">
              <Label className="text-slate-700 dark:text-slate-300">Enable Daily Reports</Label>
              <p className="text-sm text-slate-600 dark:text-slate-400">
                Send energy usage summary every day at {config.sendTime}
              </p>
            </div>
            <Switch checked={config.enabled} onCheckedChange={handleToggleEnabled} disabled={!state.isConfigured} />
          </div>

          <div className="grid gap-4 grid-cols-1 sm:grid-cols-3">
            <div className="space-y-1">
              <p className="text-sm font-medium text-slate-600 dark:text-slate-400">Configuration</p>
              <Badge
                variant={state.isConfigured ? "default" : "secondary"}
                className={
                  state.isConfigured ? "bg-green-100 text-green-800 dark:bg-green-900/50 dark:text-green-100" : ""
                }
              >
                <CheckCircle className="h-3 w-3 mr-1" />
                {state.isConfigured ? "Configured" : "Not Configured"}
              </Badge>
            </div>

            <div className="space-y-1">
              <p className="text-sm font-medium text-slate-600 dark:text-slate-400">Next Send</p>
              <p className="text-sm text-slate-900 dark:text-slate-100">{formatNextSend(state.nextScheduled)}</p>
            </div>

            <div className="space-y-1">
              <p className="text-sm font-medium text-slate-600 dark:text-slate-400">Last Sent</p>
              <p className="text-sm text-slate-900 dark:text-slate-100">{formatLastSent(state.lastSent)}</p>
            </div>
          </div>

          {state.error && (
            <Alert variant="destructive">
              <AlertTriangle className="h-4 w-4" />
              <AlertDescription>{state.error}</AlertDescription>
            </Alert>
          )}
        </CardContent>
      </Card>

      {/* EmailJS Configuration */}
      <Card className="dark:bg-slate-800/50 dark:border-slate-700">
        <CardHeader>
          <CardTitle className="flex items-center space-x-2 text-slate-900 dark:text-slate-100">
            <Settings className="h-5 w-5" />
            <span>EmailJS Configuration</span>
          </CardTitle>
          <CardDescription className="text-slate-600 dark:text-slate-400">
            Configure your EmailJS service for sending daily reports
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid gap-4 grid-cols-1 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="service-id" className="text-slate-700 dark:text-slate-300">
                Service ID
              </Label>
              <Input
                id="service-id"
                value={formData.serviceId}
                onChange={(e) => setFormData({ ...formData, serviceId: e.target.value })}
                placeholder="service_xxxxxxx"
                className="dark:border-slate-600 dark:bg-slate-700 dark:placeholder-slate-400"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="template-id" className="text-slate-700 dark:text-slate-300">
                Template ID
              </Label>
              <Input
                id="template-id"
                value={formData.templateId}
                onChange={(e) => setFormData({ ...formData, templateId: e.target.value })}
                placeholder="template_xxxxxxx"
                className="dark:border-slate-600 dark:bg-slate-700 dark:placeholder-slate-400"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="public-key" className="text-slate-700 dark:text-slate-300">
                Public Key
              </Label>
              <Input
                id="public-key"
                value={formData.publicKey}
                onChange={(e) => setFormData({ ...formData, publicKey: e.target.value })}
                placeholder="user_xxxxxxxxxxxxxxx"
                className="dark:border-slate-600 dark:bg-slate-700 dark:placeholder-slate-400"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="recipient-email" className="text-slate-700 dark:text-slate-300">
                Recipient Email
              </Label>
              <Input
                id="recipient-email"
                type="email"
                value={formData.recipientEmail}
                onChange={(e) => setFormData({ ...formData, recipientEmail: e.target.value })}
                placeholder="your@email.com"
                className="dark:border-slate-600 dark:bg-slate-700 dark:placeholder-slate-400"
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="send-time" className="text-slate-700 dark:text-slate-300">
              Daily Send Time
            </Label>
            <Input
              id="send-time"
              type="time"
              value={formData.sendTime}
              onChange={(e) => setFormData({ ...formData, sendTime: e.target.value })}
              className="dark:border-slate-600 dark:bg-slate-700 w-full sm:w-48"
            />
            <p className="text-sm text-slate-600 dark:text-slate-400">
              Time when daily reports will be sent (24-hour format)
            </p>
          </div>

          <div className="flex flex-col sm:flex-row gap-3">
            <Button onClick={handleSave} className="flex-1 sm:flex-none">
              Save Configuration
            </Button>
            <Button
              onClick={handleTestEmail}
              disabled={!state.isConfigured || isTesting}
              variant="outline"
              className="flex-1 sm:flex-none dark:border-slate-600 dark:hover:bg-slate-700 bg-transparent"
            >
              {isTesting ? (
                <>
                  <div className="mr-2 h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent" />
                  Sending...
                </>
              ) : (
                <>
                  <Send className="mr-2 h-4 w-4" />
                  Send Test Email
                </>
              )}
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Setup Instructions */}
      <Card className="dark:bg-slate-800/50 dark:border-slate-700">
        <CardHeader>
          <CardTitle className="text-slate-900 dark:text-slate-100">Setup Instructions</CardTitle>
          <CardDescription className="text-slate-600 dark:text-slate-400">
            How to configure EmailJS for daily reports
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-3">
            <div className="flex items-start space-x-3">
              <div className="flex h-6 w-6 items-center justify-center rounded-full bg-blue-100 dark:bg-blue-900 text-xs font-medium text-blue-600 dark:text-blue-400">
                1
              </div>
              <div>
                <p className="font-medium text-slate-900 dark:text-slate-100">Create EmailJS Account</p>
                <p className="text-sm text-slate-600 dark:text-slate-400">
                  Sign up at{" "}
                  <a
                    href="https://emailjs.com"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-blue-600 hover:underline"
                  >
                    emailjs.com
                  </a>{" "}
                  and create a new service
                </p>
              </div>
            </div>

            <div className="flex items-start space-x-3">
              <div className="flex h-6 w-6 items-center justify-center rounded-full bg-blue-100 dark:bg-blue-900 text-xs font-medium text-blue-600 dark:text-blue-400">
                2
              </div>
              <div>
                <p className="font-medium text-slate-900 dark:text-slate-100">Create Email Template</p>
                <p className="text-sm text-slate-600 dark:text-slate-400">
                  Create a template with variables:{" "}
                  <code className="bg-slate-100 dark:bg-slate-800 px-1 rounded">to_email</code>,{" "}
                  <code className="bg-slate-100 dark:bg-slate-800 px-1 rounded">subject</code>,{" "}
                  <code className="bg-slate-100 dark:bg-slate-800 px-1 rounded">html_content</code>
                </p>
              </div>
            </div>

            <div className="flex items-start space-x-3">
              <div className="flex h-6 w-6 items-center justify-center rounded-full bg-blue-100 dark:bg-blue-900 text-xs font-medium text-blue-600 dark:text-blue-400">
                3
              </div>
              <div>
                <p className="font-medium text-slate-900 dark:text-slate-100">Get Credentials</p>
                <p className="text-sm text-slate-600 dark:text-slate-400">
                  Copy your Service ID, Template ID, and Public Key from the EmailJS dashboard
                </p>
              </div>
            </div>

            <div className="flex items-start space-x-3">
              <div className="flex h-6 w-6 items-center justify-center rounded-full bg-blue-100 dark:bg-blue-900 text-xs font-medium text-blue-600 dark:text-blue-400">
                4
              </div>
              <div>
                <p className="font-medium text-slate-900 dark:text-slate-100">Configure & Test</p>
                <p className="text-sm text-slate-600 dark:text-slate-400">
                  Enter your credentials above, set your email and preferred time, then send a test email
                </p>
              </div>
            </div>
          </div>

          <Alert>
            <Clock className="h-4 w-4" />
            <AlertDescription>
              <strong>Note:</strong> The app uses browser scheduling, so it needs to be open at the scheduled time to
              send emails. For reliable delivery, consider keeping the PWA installed and running.
            </AlertDescription>
          </Alert>
        </CardContent>
      </Card>
    </div>
  )
}
