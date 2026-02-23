import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { format } from "date-fns";
import { CalendarIcon, GraduationCap, RotateCcw, Send, CheckCircle2 } from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Calendar } from "@/components/ui/calendar";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import FileUploadField from "@/components/FileUploadField";

const formSchema = z.object({
  fullName: z.string().trim().min(1, "Full name is required").max(100, "Name must be under 100 characters"),
  dob: z.date({ required_error: "Date of birth is required" }),
  mark10: z.string().min(1, "10th mark is required").refine(
    (v) => !isNaN(Number(v)) && Number(v) >= 0 && Number(v) <= 100,
    "Enter a valid mark between 0–100"
  ),
  mark12: z.string().min(1, "12th mark is required").refine(
    (v) => !isNaN(Number(v)) && Number(v) >= 0 && Number(v) <= 100,
    "Enter a valid mark between 0–100"
  ),
});

type FormValues = z.infer<typeof formSchema>;

interface FileState {
  aadhaar: File | null;
  marksheet10: File | null;
  marksheet12: File | null;
  photo: File | null;
}

interface FileErrors {
  aadhaar?: string;
  marksheet10?: string;
  marksheet12?: string;
  photo?: string;
}

const CollegeApplicationForm = () => {
  const [files, setFiles] = useState<FileState>({
    aadhaar: null,
    marksheet10: null,
    marksheet12: null,
    photo: null,
  });
  const [fileErrors, setFileErrors] = useState<FileErrors>({});
  const [submitted, setSubmitted] = useState(false);

  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: { fullName: "", mark10: "", mark12: "" },
  });

  const setFile = (key: keyof FileState) => (file: File | null) => {
    setFiles((prev) => ({ ...prev, [key]: file }));
    setFileErrors((prev) => ({ ...prev, [key]: undefined }));
  };

  const validateFiles = (): boolean => {
    const errors: FileErrors = {};
    if (!files.aadhaar) errors.aadhaar = "Aadhaar card is required";
    else if (files.aadhaar.type !== "application/pdf") errors.aadhaar = "Aadhaar must be a PDF file";

    if (!files.marksheet10) errors.marksheet10 = "10th marksheet is required";
    else if (!["application/pdf", "image/jpeg", "image/png", "image/jpg"].includes(files.marksheet10.type))
      errors.marksheet10 = "Only PDF or image files accepted";

    if (!files.marksheet12) errors.marksheet12 = "12th marksheet is required";
    else if (!["application/pdf", "image/jpeg", "image/png", "image/jpg"].includes(files.marksheet12.type))
      errors.marksheet12 = "Only PDF or image files accepted";

    if (!files.photo) errors.photo = "Passport photo is required";
    else if (!["image/jpeg", "image/png", "image/jpg"].includes(files.photo.type))
      errors.photo = "Only JPG or PNG images accepted";

    setFileErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const onSubmit = (data: FormValues) => {
    if (!validateFiles()) return;

    const applicationData = {
      ...data,
      dob: data.dob.toISOString(),
      files: {
        aadhaar: files.aadhaar?.name,
        marksheet10: files.marksheet10?.name,
        marksheet12: files.marksheet12?.name,
        photo: files.photo?.name,
      },
      submittedAt: new Date().toISOString(),
    };

    const existing = JSON.parse(localStorage.getItem("college_applications") || "[]");
    existing.push(applicationData);
    localStorage.setItem("college_applications", JSON.stringify(existing));

    setSubmitted(true);
  };

  const handleReset = () => {
    form.reset();
    setFiles({ aadhaar: null, marksheet10: null, marksheet12: null, photo: null });
    setFileErrors({});
    setSubmitted(false);
  };

  if (submitted) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background px-4">
        <div className="w-full max-w-md text-center space-y-6">
          <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-success/10">
            <CheckCircle2 className="h-10 w-10 text-success" />
          </div>
          <h2 className="font-heading text-2xl font-bold text-foreground">
            Application Submitted Successfully
          </h2>
          <p className="text-muted-foreground">
            Your college application has been saved. You will be notified about the next steps.
          </p>
          <Button onClick={handleReset} className="gap-2">
            <RotateCcw className="h-4 w-4" />
            Submit Another Application
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b bg-primary px-4 py-5">
        <div className="mx-auto flex max-w-2xl items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary-foreground/20">
            <GraduationCap className="h-6 w-6 text-primary-foreground" />
          </div>
          <div>
            <h1 className="font-heading text-xl font-bold text-primary-foreground">
              College Application
            </h1>
            <p className="text-xs text-primary-foreground/70">
              Admission Form 2025–26
            </p>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-2xl px-4 py-8">
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
            {/* Student Details */}
            <section className="space-y-4">
              <h2 className="font-heading text-lg font-semibold text-foreground border-b pb-2">
                Student Details
              </h2>

              <FormField
                control={form.control}
                name="fullName"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Full Name</FormLabel>
                    <FormControl>
                      <Input placeholder="Enter your full name" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="dob"
                render={({ field }) => (
                  <FormItem className="flex flex-col">
                    <FormLabel>Date of Birth</FormLabel>
                    <Popover>
                      <PopoverTrigger asChild>
                        <FormControl>
                          <Button
                            variant="outline"
                            className={cn(
                              "w-full justify-start text-left font-normal",
                              !field.value && "text-muted-foreground"
                            )}
                          >
                            <CalendarIcon className="mr-2 h-4 w-4" />
                            {field.value ? format(field.value, "PPP") : "Select your date of birth"}
                          </Button>
                        </FormControl>
                      </PopoverTrigger>
                      <PopoverContent className="w-auto p-0" align="start">
                        <Calendar
                          mode="single"
                          selected={field.value}
                          onSelect={field.onChange}
                          disabled={(date) => date > new Date() || date < new Date("1990-01-01")}
                          initialFocus
                          className="p-3 pointer-events-auto"
                        />
                      </PopoverContent>
                    </Popover>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </section>

            {/* Academic Details */}
            <section className="space-y-4">
              <h2 className="font-heading text-lg font-semibold text-foreground border-b pb-2">
                Academic Details
              </h2>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <FormField
                  control={form.control}
                  name="mark10"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>10th Mark (%)</FormLabel>
                      <FormControl>
                        <Input
                          type="number"
                          min={0}
                          max={100}
                          placeholder="e.g. 85"
                          {...field}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="mark12"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>12th Mark (%)</FormLabel>
                      <FormControl>
                        <Input
                          type="number"
                          min={0}
                          max={100}
                          placeholder="e.g. 90"
                          {...field}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
            </section>

            {/* Document Uploads */}
            <section className="space-y-4">
              <h2 className="font-heading text-lg font-semibold text-foreground border-b pb-2">
                Document Uploads
              </h2>

              <FileUploadField
                label="Aadhaar Card"
                accept=".pdf"
                helpText="PDF format only"
                error={fileErrors.aadhaar}
                onFileChange={setFile("aadhaar")}
              />

              <FileUploadField
                label="10th Marksheet"
                accept=".pdf,.jpg,.jpeg,.png"
                helpText="PDF or image (JPG, PNG)"
                error={fileErrors.marksheet10}
                onFileChange={setFile("marksheet10")}
              />

              <FileUploadField
                label="12th Marksheet"
                accept=".pdf,.jpg,.jpeg,.png"
                helpText="PDF or image (JPG, PNG)"
                error={fileErrors.marksheet12}
                onFileChange={setFile("marksheet12")}
              />

              <FileUploadField
                label="Passport Size Photo"
                accept=".jpg,.jpeg,.png"
                helpText="JPG or PNG image only"
                error={fileErrors.photo}
                onFileChange={setFile("photo")}
                showPreview
              />
            </section>

            {/* Actions */}
            <div className="flex flex-col gap-3 sm:flex-row sm:justify-end">
              <Button type="button" variant="outline" onClick={handleReset} className="gap-2">
                <RotateCcw className="h-4 w-4" />
                Reset Form
              </Button>
              <Button type="submit" className="gap-2">
                <Send className="h-4 w-4" />
                Submit Application
              </Button>
            </div>
          </form>
        </Form>
      </main>
    </div>
  );
};

export default CollegeApplicationForm;
