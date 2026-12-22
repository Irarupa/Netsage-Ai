/**
 * Deterministic Rule-Based Checker for Cisco Packet Tracer Show Outputs
 * Pure parsing and regex logic with no external LLM dependencies.
 */

export interface RuleCheckDefinition {
  id: string;
  name: string;
  description: string;
  check: (symptom: string, topology: string, showOutput: string) => {
    status: 'Pass' | 'Fail';
    explanation: string;
  };
}

// IP utility helper
function ipToNumber(ip: string): number {
  const parts = ip.split('.').map(Number);
  if (parts.length !== 4 || parts.some(p => isNaN(p) || p < 0 || p > 255)) {
    return 0;
  }
  return ((parts[0] << 24) >>> 0) + (parts[1] << 16) + (parts[2] << 8) + parts[3];
}

function maskToCIDR(mask: string): number {
  const num = ipToNumber(mask);
  let count = 0;
  for (let i = 31; i >= 0; i--) {
    if ((num & (1 << i)) !== 0) count++;
    else break;
  }
  return count;
}

function areInSameSubnet(ip1: string, ip2: string, mask: string): boolean {
  const n1 = ipToNumber(ip1);
  const n2 = ipToNumber(ip2);
  const m = ipToNumber(mask);
  return (n1 & m) === (n2 & m);
}

export const RULE_CHECKERS: RuleCheckDefinition[] = [
  {
    id: 'duplicate_ip',
    name: 'Duplicate IP Detection',
    description: 'Scans for conflicting duplicate IP addresses assigned across interfaces, hosts, or syslog notifications.',
    check: (_symptom, topology, showOutput) => {
      const combined = `${topology}\n${showOutput}`;
      
      // Check for explicit duplicate IP syslog/error patterns
      const dupSyslog = combined.match(/(?:duplicate\s+address|duplicate\s+ip|IP-4-DUPADDR|conflict\s+with\s+address)\s*([0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3})/i);
      if (dupSyslog) {
        return {
          status: 'Fail',
          explanation: `Duplicate IP address detected in logs: ${dupSyslog[1]} is reported as conflicting across active hosts/interfaces.`
        };
      }

      // Parse interface IP assignments from "show ip interface brief" or "interface ... ip address"
      const ipAssignments: { ip: string; source: string }[] = [];
      const lines = showOutput.split('\n');

      for (const line of lines) {
        // Match "GigabitEthernet0/0   192.168.1.1   YES NVRAM  up  up"
        const briefMatch = line.match(/^([A-Za-z0-9\/\.\-]+)\s+([0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3})\s+/);
        if (briefMatch && briefMatch[2] !== 'unassigned') {
          ipAssignments.push({ ip: briefMatch[2], source: `Interface ${briefMatch[1]}` });
        }

        // Match "ip address 192.168.1.1 255.255.255.0"
        const configMatch = line.match(/ip\s+address\s+([0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3})\s+([0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3})/i);
        if (configMatch) {
          ipAssignments.push({ ip: configMatch[1], source: `Config line: ${line.trim()}` });
        }

        // Match "Host IP: 192.168.1.10" or "PC1: 192.168.1.1" in topology
        const hostMatch = line.match(/(?:PC[0-9]|Host[0-9]|Server[0-9]|Client[0-9]|Router[0-9]|R[0-9]|SW[0-9])[:\s\(\)]+([0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3})/i);
        if (hostMatch) {
          ipAssignments.push({ ip: hostMatch[1], source: `Topology device: ${line.trim()}` });
        }
      }

      // Check duplicates
      const seen = new Map<string, string>();
      for (const item of ipAssignments) {
        if (seen.has(item.ip) && seen.get(item.ip) !== item.source) {
          return {
            status: 'Fail',
            explanation: `Duplicate IP address found: ${item.ip} is assigned in both [${seen.get(item.ip)}] and [${item.source}].`
          };
        }
        seen.set(item.ip, item.source);
      }

      return {
        status: 'Pass',
        explanation: 'No duplicate IP addresses detected across parsed interfaces and topology nodes.'
      };
    }
  },
  {
    id: 'wrong_subnet_mask',
    name: 'Wrong Subnet Mask Detection',
    description: 'Detects mismatched subnet masks between link peers, invalid wildcard masks in OSPF/EIGRP/ACLs, or CIDR errors.',
    check: (_symptom, topology, showOutput) => {
      const text = `${topology}\n${showOutput}`;

      // Check for inverted or invalid wildcard mask in OSPF: "network 192.168.1.0 255.255.255.0 area 0"
      const invalidOspfWildcard = text.match(/network\s+([0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3})\s+(255\.[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3})\s+area/i);
      if (invalidOspfWildcard) {
        return {
          status: 'Fail',
          explanation: `Invalid OSPF network statement: subnet mask '${invalidOspfWildcard[2]}' used instead of inverse wildcard mask (e.g. 0.0.0.255).`
        };
      }

      // Check for point-to-point /30 mask mismatch (e.g. 255.255.255.252 on one side vs 255.255.255.0 on another)
      const p2pMatch1 = text.match(/(?:Gi|Fa|Se|Serial|GigabitEthernet)[^\n]*?(?:192\.168\.|10\.|172\.[0-9]+)\.[0-9\.]+\s+(255\.255\.255\.(?:0|128|192|224|240|248|252))/gi);
      if (p2pMatch1 && p2pMatch1.length >= 2) {
        // If connecting /30 vs /24 on same link
        if (text.includes('/30') && text.includes('/24') && (text.includes('mismatch') || text.includes('neighbor down') || text.includes('OSPF-5-ADJCHG'))) {
          return {
            status: 'Fail',
            explanation: 'Subnet mask mismatch detected on point-to-point link (e.g. /30 vs /24), preventing routing adjacency or direct unicast.'
          };
        }
      }

      // Explicit mask mismatch in text
      if (/subnet\s+mask\s+(?:mismatch|wrong|incorrect|invalid)/i.test(text) || /mask\s+mismatch\s+on\s+interface/i.test(text)) {
        return {
          status: 'Fail',
          explanation: 'Subnet mask mismatch detected: Interfaces or endpoints on the same broadcast domain have conflicting prefix lengths.'
        };
      }

      return {
        status: 'Pass',
        explanation: 'Subnet masks and OSPF/ACL wildcard masks appear valid and correctly structured.'
      };
    }
  },
  {
    id: 'gateway_mismatch',
    name: 'Gateway / Subnet Mismatch Detection',
    description: 'Verifies that default gateway IP addresses belong to the same subnet as the host or switch interface.',
    check: (symptom, topology, showOutput) => {
      const text = `${symptom}\n${topology}\n${showOutput}`;

      // Check "ip default-gateway" or host IP + Default Gateway configurations
      const gwMatch = text.match(/(?:default[\s\-_]gateway|gateway|Default Gateway)[:\s]+([0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3})/i);
      const hostIpMatch = text.match(/(?:IP Address|IPv4 Address|Host IP|Client IP|PC[0-9]\s+IP)[:\s]+([0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3})/i);
      const maskMatch = text.match(/(?:Subnet Mask|Mask)[:\s]+(255\.[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3})/i) || text.match(/\/([0-9]{1,2})/);

      if (gwMatch && hostIpMatch) {
        const gwIp = gwMatch[1];
        const hostIp = hostIpMatch[1];
        let mask = '255.255.255.0';
        if (maskMatch) {
          if (maskMatch[1].startsWith('255.')) {
            mask = maskMatch[1];
          } else {
            const cidr = parseInt(maskMatch[1], 10);
            if (cidr === 24) mask = '255.255.255.0';
            else if (cidr === 16) mask = '255.255.0.0';
            else if (cidr === 8) mask = '255.0.0.0';
            else if (cidr === 28) mask = '255.255.255.240';
            else if (cidr === 30) mask = '255.255.255.252';
          }
        }

        if (!areInSameSubnet(gwIp, hostIp, mask)) {
          return {
            status: 'Fail',
            explanation: `Gateway subnet mismatch: Host IP (${hostIp}) and Default Gateway (${gwIp}) do not belong to the same subnet (${mask}).`
          };
        }
      }

      // Check router subinterface IP vs helper-address or gateway IP discrepancy
      if (/default-gateway\s+([0-9\.]+)/i.test(showOutput) && /interface\s+Vlan\s*([0-9]+)/i.test(showOutput)) {
        const swGw = showOutput.match(/ip\s+default-gateway\s+([0-9\.]+)/i);
        const vlanIp = showOutput.match(/interface\s+Vlan[0-9]+\s+ip\s+address\s+([0-9\.]+)\s+([0-9\.]+)/i);
        if (swGw && vlanIp) {
          if (!areInSameSubnet(swGw[1], vlanIp[1], vlanIp[2])) {
            return {
              status: 'Fail',
              explanation: `Switch management gateway mismatch: 'ip default-gateway ${swGw[1]}' is not in the management SVI subnet (${vlanIp[1]} ${vlanIp[2]}).`
            };
          }
        }
      }

      if (/gateway\s+(?:mismatch|wrong|unreachable|different\s+subnet)/i.test(text)) {
        return {
          status: 'Fail',
          explanation: 'Default gateway configuration mismatch detected with host or router interface subnet.'
        };
      }

      return {
        status: 'Pass',
        explanation: 'Default gateway configurations match host/interface local subnet ranges.'
      };
    }
  },
  {
    id: 'interface_down',
    name: 'Interface Down / Administratively Down Detection',
    description: 'Identifies interfaces in administratively down, line protocol down, err-disabled, or shutdown states.',
    check: (_symptom, _topology, showOutput) => {
      const downInterfaces: string[] = [];

      // Check "show ip interface brief" lines
      const lines = showOutput.split('\n');
      for (const line of lines) {
        // GigabitEthernet0/0/0  192.168.1.1  YES manual  administratively down down
        const adminDown = line.match(/^([A-Za-z0-9\/\.\-]+)\s+[0-9\.\w]+\s+(?:YES|NO)\s+\w+\s+(administratively\s+down|down)\s+(down)/i);
        if (adminDown) {
          downInterfaces.push(`${adminDown[1]} (${adminDown[2].toLowerCase()}/${adminDown[3].toLowerCase()})`);
          continue;
        }

        // GigabitEthernet0/1 is administratively down, line protocol is down
        const detailedDown = line.match(/^([A-Za-z0-9\/\.\-]+)\s+is\s+(administratively\s+down|down),\s+line\s+protocol\s+is\s+(down)/i);
        if (detailedDown) {
          downInterfaces.push(`${detailedDown[1]} (${detailedDown[2]}/${detailedDown[3]})`);
          continue;
        }

        // err-disabled
        if (/err-disabled/i.test(line)) {
          const errMatch = line.match(/^([A-Za-z0-9\/\.\-]+)/);
          if (errMatch) {
            downInterfaces.push(`${errMatch[1]} (err-disabled)`);
          }
        }
      }

      // Check for standalone "shutdown" in active interface blocks
      if (downInterfaces.length === 0 && /shutdown/i.test(showOutput)) {
        const ifaceBlock = showOutput.match(/interface\s+([A-Za-z0-9\/\.\-]+)[\s\S]*?shutdown/i);
        if (ifaceBlock) {
          downInterfaces.push(`${ifaceBlock[1]} (configured with 'shutdown')`);
        }
      }

      if (downInterfaces.length > 0) {
        return {
          status: 'Fail',
          explanation: `Inactive interfaces detected: ${downInterfaces.join(', ')}. Requires 'no shutdown' or physical link restoration.`
        };
      }

      return {
        status: 'Pass',
        explanation: 'All evaluated network interfaces are currently up / up.'
      };
    }
  },
  {
    id: 'missing_vlan',
    name: 'Missing VLAN / Trunk Pruning Detection',
    description: 'Detects ports assigned to non-existent VLANs, missing trunk encapsulation, or missing allowed VLAN IDs on trunks.',
    check: (symptom, topology, showOutput) => {
      const text = `${symptom}\n${topology}\n${showOutput}`;

      // Check for switchport access vlan <num> where vlan <num> is not in "show vlan brief"
      const accessVlanMatches = [...showOutput.matchAll(/switchport\s+access\s+vlan\s+([0-9]+)/gi)];
      const vlanBriefSection = showOutput.match(/show\s+vlan\s+brief[\s\S]*?(?=(?:SW|Router|#|\n\n\n|$))/i);

      if (vlanBriefSection && accessVlanMatches.length > 0) {
        const vlanBriefText = vlanBriefSection[0];
        for (const match of accessVlanMatches) {
          const vlanId = match[1];
          // Check if vlanId exists in first column of show vlan brief
          const vlanExists = new RegExp(`^${vlanId}\\s+`, 'm').test(vlanBriefText);
          if (!vlanExists && vlanId !== '1') {
            return {
              status: 'Fail',
              explanation: `Port configured for non-existent VLAN ${vlanId}: VLAN ${vlanId} is not created in the VLAN database ('show vlan brief').`
            };
          }
        }
      }

      // Check for trunk allowed VLAN omission: e.g. "switchport trunk allowed vlan 10,20" but traffic is on VLAN 30
      const trunkAllowedMatch = showOutput.match(/switchport\s+trunk\s+allowed\s+vlan\s+([0-9,\-]+)/i);
      const targetVlanMatch = text.match(/(?:VLAN|vlan)\s*([0-9]+)/i);
      if (trunkAllowedMatch && targetVlanMatch) {
        const allowedStr = trunkAllowedMatch[1];
        const targetVlan = targetVlanMatch[1];
        const allowedVlans = allowedStr.split(',').flatMap(part => {
          if (part.includes('-')) {
            const [start, end] = part.split('-').map(Number);
            return Array.from({ length: end - start + 1 }, (_, i) => String(start + i));
          }
          return [part.trim()];
        });

        if (!allowedVlans.includes(targetVlan) && targetVlan !== '1') {
          return {
            status: 'Fail',
            explanation: `Trunk link pruning fault: Required VLAN ${targetVlan} is not included in 'switchport trunk allowed vlan ${allowedStr}'.`
          };
        }
      }

      // Check for native VLAN mismatch
      if (/native\s+vlan\s+mismatch/i.test(text) || /CDP-4-NATIVE_VLAN_MISMATCH/i.test(text)) {
        return {
          status: 'Fail',
          explanation: 'Native VLAN mismatch detected between 802.1Q trunk peer switches (e.g. VLAN 1 vs VLAN 99).'
        };
      }

      // General missing VLAN flag in symptom/output
      if (/vlan\s+does\s+not\s+exist/i.test(text) || /access\s+vlan\s+missing/i.test(text)) {
        return {
          status: 'Fail',
          explanation: 'VLAN configuration fault: Switch port assigned to undefined or inactive VLAN.'
        };
      }

      return {
        status: 'Pass',
        explanation: 'VLAN database definitions and trunk configurations are consistent.'
      };
    }
  },
  {
    id: 'missing_route',
    name: 'Missing Route / Default Gateway of Last Resort Detection',
    description: 'Checks routing table for missing default static routes (0.0.0.0/0), unreachable next-hops, or missing dynamic routes.',
    check: (symptom, topology, showOutput) => {
      const text = `${symptom}\n${topology}\n${showOutput}`;

      // Check "show ip route"
      const hasRoutingTable = /show\s+ip\s+route/i.test(showOutput) || /Gateway\s+of\s+last\s+resort/i.test(showOutput);
      if (hasRoutingTable) {
        const noGatewayOfLastResort = /Gateway\s+of\s+last\s+resort\s+is\s+not\s+set/i.test(showOutput);
        const requiresInternetOrExternal = /internet|external|HQ|remote|outside|0\.0\.0\.0/i.test(symptom) || /default\s+route/i.test(symptom);

        if (noGatewayOfLastResort && requiresInternetOrExternal) {
          return {
            status: 'Fail',
            explanation: "Missing default static route: 'Gateway of last resort is not set' in the routing table, preventing packet forwarding to outside subnets."
          };
        }

        // Check if destination subnet from symptom/topology is missing in "show ip route"
        const destSubnetMatch = text.match(/(?:reach|ping|access|destination)\s+(?:subnet\s+|network\s+)?([0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\.0)/i);
        if (destSubnetMatch) {
          const destSubnet = destSubnetMatch[1];
          if (!showOutput.includes(destSubnet) && noGatewayOfLastResort) {
            return {
              status: 'Fail',
              explanation: `Missing routing table entry: Destination subnet ${destSubnet} is not present in 'show ip route' and no default gateway exists.`
            };
          }
        }
      }

      // Check OSPF / EIGRP passive-interface blocking updates or missing network statement
      if (/passive-interface/i.test(showOutput) && /neighbor/i.test(symptom)) {
        return {
          status: 'Fail',
          explanation: "Routing protocol adjacency failure: Interface configured with 'passive-interface' suppressing Hello/Update packets."
        };
      }

      if (/missing\s+route|no\s+route\s+to\s+host|route\s+not\s+found/i.test(text)) {
        return {
          status: 'Fail',
          explanation: 'Routing table lookup failure: No valid static or dynamic route entry found for target network.'
        };
      }

      return {
        status: 'Pass',
        explanation: 'Routing table contains appropriate local/static/dynamic routes and gateway of last resort.'
      };
    }
  }
];

export function runAllRuleChecks(caseItem: {
  id: string;
  symptom: string;
  topology_note: string;
  show_output: string;
}): {
  id: string;
  case_id: string;
  check_name: string;
  status: 'Pass' | 'Fail';
  explanation: string;
  run_at: string;
}[] {
  const timestamp = new Date().toISOString();
  return RULE_CHECKERS.map(rule => {
    const result = rule.check(caseItem.symptom, caseItem.topology_note, caseItem.show_output);
    return {
      id: `rule_${rule.id}_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`,
      case_id: caseItem.id,
      check_name: rule.id,
      status: result.status,
      explanation: result.explanation,
      run_at: timestamp
    };
  });
}
