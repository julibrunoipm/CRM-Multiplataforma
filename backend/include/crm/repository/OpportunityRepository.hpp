#pragma once

#include "crm/domain/Opportunity.hpp"

#include <optional>
#include <string>
#include <vector>

namespace crm {

class OpportunityRepository {
public:
    virtual ~OpportunityRepository() = default;

    virtual void add(const Opportunity& opportunity) = 0;
    virtual std::optional<Opportunity> findById(const std::string& id) const = 0;
    virtual std::vector<Opportunity> findAll() const = 0;
    virtual void update(const Opportunity& opportunity) = 0;
    virtual bool remove(const std::string& id) = 0;
    virtual size_t size() const = 0;
};

}  // namespace crm
