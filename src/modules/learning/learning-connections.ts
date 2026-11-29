import type { TheoryLesson, TheoryModule } from "./domain";
import { correctOptions } from "./saa-data";
import type { LearningLab, PracticeQuestion } from "./saa-data";
import { createSaaExamPool } from "./saa-question-bank";

// Question tags can include distractors. Require a concept in the question or a correct choice,
// then use the tags and exam domain to rank the matching lessons.
const saaLessonRules: Record<string, readonly [RegExp, ...string[]]> = {
  "secure-iam": [/\b(?:iam (?:polic(?:y|ies)|roles?|users?|groups?)|identity-based|resource-based polic|service control polic)/i, "iam", "organizations"],
  "secure-least-privilege": [/\b(?:least privilege|temporary (?:security )?credentials|instance profiles?|iam roles? for (?:ec2|lambda)|assume ?role|sts)\b/i, "iam", "sts"],
  "secure-federation": [/\b(?:federation|federated|saml|identity center|single sign.on|multi.factor authentication|mfa|cognito)\b/i, "iam-identity-center", "cognito", "directory-service"],
  "secure-cross-account": [/\b(?:cross.account|(?:another|different) (?:aws )?accounts?|resource access manager|resource sharing)\b/i, "iam", "organizations", "resource-access-manager", "sts"],
  "secure-vpc": [/\b(?:public subnets?|private subnets?|route tables?|nat gateways?|transit gateways?|vpc peering|internet gateways?)\b/i, "vpc", "nat-gateway", "transit-gateway"],
  "secure-endpoints": [/\b(?:security groups?|network acl|network access control lists?|vpc endpoints?|privatelink|gateway endpoint|interface endpoint)/i, "vpc", "vpc-endpoint"],
  "secure-encryption": [/\b(?:kms|cloudhsm|encrypt(?:s|ed|ion)?|customer.managed keys?|sse.s3|sse.kms|tls certificates?)\b/i, "kms", "cloudhsm", "acm"],
  "secure-secrets": [/\b(?:secrets manager|parameter store|secret rotation|cloudtrail|guardduty|macie|aws waf|aws shield|aws inspector|amazon inspector)\b/i, "secrets-manager", "ssm-parameter-store", "cloudtrail", "guardduty", "macie", "waf", "shield", "inspector"],
  "resilient-regions": [/\b(?:availability zones?|multi.az|multi.region|regional failover|fault isolation|single (?:az|region))\b/i, "vpc", "route-53", "ec2"],
  "resilient-compute": [/\b(?:elastic load balanc|(?:application|network|gateway|classic) load balanc|auto scaling group|load balancer health check)/i, "elb", "ec2-auto-scaling"],
  "resilient-databases": [/\b(?:multi.az (?:db |database )?(?:instance|deployment|cluster)|rds multi.az|read replicas?|aurora replicas?|database failover|standby (?:instance|database))\b/i, "rds", "aurora"],
  "resilient-storage": [/\b(?:s3 (?:cross.region |same.region )?replication|object replication|bucket replication|versioning|object lock|cross.region replication)\b/i, "s3", "s3-glacier"],
  "resilient-queues": [/\b(?:sqs|dead.letter queues?|visibility timeout|long polling|fifo queues?|message retries)\b/i, "sqs"],
  "resilient-events": [/\b(?:eventbridge|sns|fan.out|event bus|step functions)\b/i, "eventbridge", "sns", "step-functions"],
  "resilient-backups": [/\b(?:aws backup|backup plans?|backup vault|restor(?:e|ing) (?:from|a backup)|(?:create|copy|restore|automated|periodic) (?:ebs |rds )?snapshots?|point.in.time recover|rpo|rto)\b/i, "aws-backup", "dlm", "rds", "ebs"],
  "resilient-disaster-recovery": [/\b(?:disaster recovery|pilot light|warm standby|multi.site|elastic disaster recovery|backup.and.restore|rpo|rto)\b/i, "drs", "aws-backup", "route-53"],
  "performance-compute": [/\b(?:fargate|ecs|eks|(?:aws )?lambda|elastic beanstalk|containers?|serverless compute|aws batch)\b/i, "ec2", "lambda", "ecs", "eks", "fargate", "elastic-beanstalk", "aws-batch"],
  "performance-caching": [/\b(?:elasticache|dax|cloudfront (?:cache|distribution)|cache (?:policy|invalidation|hit|results)|redis|memcached)\b/i, "elasticache", "dax", "cloudfront"],
  "performance-database": [/\b(?:dynamodb|aurora|rds|documentdb|neptune|redshift|database (?:reads?|writes?|workloads?)|(?:global|local) secondary index|read replicas?)\b/i, "dynamodb", "aurora", "rds", "documentdb", "redshift"],
  "performance-storage": [/\b(?:ebs|efs|fsx|iops|provisioned throughput|object storage|block storage|file storage|parallel file system|nfs|smb)\b/i, "s3", "ebs", "efs", "fsx-windows", "fsx-lustre", "fsx-ontap", "fsx-openzfs"],
  "performance-messaging": [/\b(?:sqs|sns|eventbridge|amazon mq|decoupl(?:e|ed|ing)|message queues?|event.driven)\b/i, "sqs", "sns", "amazon-mq", "eventbridge"],
  "performance-global": [/\b(?:route 53|dns|global accelerator|edge locations?|latency.based routing|geolocation routing|cloudfront distribution|anycast)\b/i, "route-53", "global-accelerator", "cloudfront"],
  "performance-scaling": [/\b(?:target tracking|scaling polic|scaling metric|queue depth|backlog per instance|capacity planning|predictive scaling|scheduled scaling|auto scaling group)/i, "ec2-auto-scaling", "cloudwatch", "sqs"],
  "cost-compute": [/\b(?:spot instances?|savings plans?|reserved instances?|on.demand (?:pricing|instances?)|compute savings|capacity reservations?)\b/i, "ec2", "ec2-auto-scaling", "rds"],
  "cost-right-sizing": [/\b(?:right.siz|compute optimizer|over.provision|under.utiliz|idle (?:instances?|resources?)|downsizing|burstable instance)/i, "ec2", "ec2-auto-scaling", "cloudwatch", "trusted-advisor"],
  "cost-storage": [/\b(?:lifecycle (?:polic|rul|configuration)|storage classes?|intelligent.tiering|standard.ia|one zone.ia|s3 glacier|infrequent access)/i, "s3", "s3-glacier"],
  "cost-data-transfer": [/\b(?:data transfer (?:cost|fee|charg)|(?:cross|inter).az (?:traffic|transfer)|(?:egress|bandwidth) (?:cost|fee|charg)|nat gateway (?:charg|cost))/i, "vpc", "nat-gateway", "cloudfront", "direct-connect"],
  "cost-managed-services": [/\b(?:fully.managed|pay.per.request|pay.per.use|serverless (?:service|architecture|solution))\b/i, "lambda", "dynamodb", "fargate", "aurora", "sqs"],
  "cost-monitoring": [/\b(?:cost explorer|aws budgets|billing alarms?|cost and usage report|cost allocation tags?|cost anomaly detection)\b/i, "cost-explorer", "aws-budgets", "cost-and-usage-report"],
  "kinesis-streaming-basics": [/\b(?:kinesis(?: data streams| data firehose| video streams)?|data firehose|streaming data|real.time streaming)\b/i, "kinesis-data-streams", "kinesis-data-firehose", "kinesis-data-analytics"],
  "kinesis-shards": [/\b(?:kinesis.{0,110}(?:shards?|partition keys?|capacity mode|on.demand)|(?:shards?|partition keys?|capacity mode).{0,110}kinesis)\b/i, "kinesis-data-streams"],
  "kinesis-iam": [/\b(?:kinesis.{0,130}(?:iam|permissions?|polic(?:y|ies)|putrecords?|getrecords?)|(?:iam|permissions?|polic(?:y|ies)|putrecords?|getrecords?).{0,130}kinesis)\b/i, "kinesis-data-streams", "iam"],
  "kinesis-operations": [/\b(?:kinesis.{0,130}(?:retention|consumer lag|replay|cloudwatch|enhanced fan.out|iterator age)|(?:retention|consumer lag|replay|cloudwatch|enhanced fan.out|iterator age).{0,130}kinesis)\b/i, "kinesis-data-streams", "cloudwatch"],
};

const saaLabRules: Record<string, readonly RegExp[]> = {
  "multi-az-web": [/\b(?:multi.az|availability zones?)\b/i, /\b(?:load balanc|auto scaling|rds|aurora)/i],
  "decoupled-orders": [/\bsqs\b/i, /\b(?:workers?|consumers?|decoupl|queue|backlog|orders?|visibility timeout|dead.letter)/i],
  "private-content": [/\bcloudfront\b/i, /\b(?:private (?:s3|bucket|content)|origin access|oac|oai|signed (?:urls?|cookies?)|s3 bucket polic|block public access)/i],
  "kinesis-streaming": [/\b(?:kinesis (?:data )?streams?|kinesis.{0,50}shards?)\b/i, /\b(?:consumer|producer|replay|shard|retention|partition key|streaming|real.time|records?)/i],
};

export type LinkedLearning = { lessons: TheoryLesson[]; labs: LearningLab[] };

function addToIndex<T>(index: Map<string, T[]>, id: string, item: T) {
  const items = index.get(id);
  if (items) items.push(item);
  else index.set(id, [item]);
}

export function buildLearningConnections(modules: TheoryModule[], labs: LearningLab[], questions: PracticeQuestion[], isSaa: boolean) {
  const questionsByLab = new Map<string, PracticeQuestion[]>();
  const questionsByLesson = new Map<string, PracticeQuestion[]>();
  const lessonsByLab = new Map<string, TheoryLesson[]>();
  const byQuestion = new Map<string, LinkedLearning>();
  const lessons = modules.flatMap((module) => module.lessons.map((lesson) => {
    const rule: readonly [RegExp?, ...string[]] = isSaa && Object.hasOwn(saaLessonRules, lesson.id) ? saaLessonRules[lesson.id] : [];
    const [concept, ...services] = rule;
    return { lesson, domain: module.title, concept, services };
  }));
  const labIds = new Set(labs.map(({ id }) => id));
  for (const { lesson } of lessons) {
    for (const id of new Set(lesson.relatedLabIds)) {
      if (labIds.has(id)) addToIndex(lessonsByLab, id, lesson);
    }
  }

  for (const question of questions) {
    const choices = correctOptions(question);
    const prompt = question.prompt.replace(/\s+/g, " ");
    const evidence = [prompt, ...question.options.filter(({ id }) => choices.includes(id)).map(({ text }) => text)].join(" ").replace(/\s+/g, " ");
    const relatedLabs = labs.filter(({ id, relatedQuestionIds }) => relatedQuestionIds.includes(question.id) ||
      (isSaa && Object.hasOwn(saaLabRules, id) && saaLabRules[id].every((pattern) => pattern.test(evidence))));
    const relatedLessons = lessons.flatMap(({ lesson, domain, concept, services }) => {
      if (!concept) {
        return relatedLabs.some(({ id }) => lesson.relatedLabIds.includes(id)) ? [{ lesson, score: 1 }] : [];
      }
      if (!concept.test(evidence)) return [];
      const score = (concept.test(prompt) ? 4 : 2) +
        (question.serviceIds?.some((service) => services.includes(service)) ? 2 : 0) +
        (question.domain === domain ? 1 : 0);
      return [{ lesson, score }];
    }).sort((left, right) => right.score - left.score).map(({ lesson }) => lesson);
    if (relatedLessons.length || relatedLabs.length) byQuestion.set(question.id, { lessons: relatedLessons, labs: relatedLabs });
    for (const lab of relatedLabs) addToIndex(questionsByLab, lab.id, question);
    for (const lesson of relatedLessons) addToIndex(questionsByLesson, lesson.id, question);
  }

  if (isSaa) {
    for (const index of [questionsByLab, questionsByLesson]) {
      for (const [id, related] of index) index.set(id, createSaaExamPool(related));
    }
  }

  return { byQuestion, questionsByLab, questionsByLesson, lessonsByLab };
}

export type LearningConnections = ReturnType<typeof buildLearningConnections>;
